import { useState, useRef, useCallback } from 'react';
import { Entities, InteractionReport, UserProfile, IncludeProfile, AnalysisStepDetail, Message } from '../types';
import { interactionSSE, SSEProgressEvent, SSEResultEvent } from '../services/api';
import { convertReportToMarkdown } from '../utils/reportConverter';
import { createAssistantMessage } from '../utils/messageHelpers';

// 제품 후보 타입
interface ProductCandidate {
  product_name: string;
  ingredients: string[];
}

// 대기 중인 상호작용 분석 상태
export interface PendingInteraction {
  originalQuery: string;
  entities: Entities;
  profileDrugs: string[];
  profileSupplements: string[];
  profileConditions: string[];
  age: number | null;
  gender: string | null;
  mergedDrugs: string[];
  mergedSupplements: string[];
  includeProfile: IncludeProfile;
  multipleMatches?: Record<string, ProductCandidate[]>;
  selectedProducts?: Record<string, string>;
}

interface UseInteractionProps {
  userProfile?: UserProfile;
  analysisMode: 'simple' | 'thinking';
  messages: Message[];
  onUpdateSession: (messages: Message[]) => void;
}

export const useInteraction = ({
  userProfile,
  analysisMode,
  messages,
  onUpdateSession,
}: UseInteractionProps) => {
  const [pendingInteraction, setPendingInteraction] = useState<PendingInteraction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingSteps, setThinkingSteps] = useState<string[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [liveAnalysisSteps, setLiveAnalysisSteps] = useState<AnalysisStepDetail[]>([]);
  const [streamingContent, setStreamingContent] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState(false);

  const abortControllerRef = useRef<(() => void) | null>(null);
  const isCancelledRef = useRef<boolean>(false);

  // 상호작용 확인 준비
  const prepareInteractionCheck = useCallback(async (
    entities: Entities,
    originalQuery: string,
    includeProfile: IncludeProfile
  ): Promise<PendingInteraction> => {
    const profileDrugs = userProfile?.medications || [];
    const profileSupplements = userProfile?.supplements || [];
    const profileConditions = userProfile?.conditions || [];
    const age = userProfile?.age || null;
    const gender = userProfile?.gender || null;

    const shouldIncludeProfile = includeProfile !== 'false';

    const mergedDrugs = shouldIncludeProfile
      ? [...new Set([...entities.drugs, ...profileDrugs])]
      : [...entities.drugs];
    const mergedSupplements = shouldIncludeProfile
      ? [...new Set([...entities.supplements, ...profileSupplements])]
      : [...entities.supplements];

    let multipleMatches: Record<string, ProductCandidate[]> | undefined;

    try {
      if (entities.drugs.length > 0 || entities.supplements.length > 0) {
        const preCheckResult = await interactionSSE.preCheck({
          drugs: entities.drugs,
          supplements: entities.supplements
        });

        if (preCheckResult.needs_selection) {
          multipleMatches = preCheckResult.multiple_matches;
        }
      }
    } catch (error) {
      console.error('Pre-check 실패:', error);
    }

    return {
      originalQuery, entities, profileDrugs, profileSupplements, profileConditions,
      age, gender, mergedDrugs, mergedSupplements, includeProfile, multipleMatches, selectedProducts: {},
    };
  }, [userProfile]);

  // 항목 부족 안내 메시지
  const generateInsufficientItemsMessage = useCallback((pending: PendingInteraction): string => {
    const items = [...pending.mergedDrugs, ...pending.mergedSupplements, ...pending.entities.foods];

    if (items.length === 0) {
      return `상호작용을 분석하려면 최소 2개 이상의 약물, 영양제, 또는 음식이 필요합니다.

현재 프로필에 등록된 약물/영양제가 없습니다.

**다음 중 하나를 시도해보세요:**
1. 프로필에서 현재 복용 중인 약물/영양제를 등록해주세요
2. "타이레놀이랑 오메가3 같이 먹어도 돼?" 처럼 2개 이상을 함께 질문해주세요`;
    }

    return `상호작용을 분석하려면 최소 2개 이상의 약물, 영양제, 또는 음식이 필요합니다.

현재 확인된 항목: **${items.join(', ')}** (1개)

**다음 중 하나를 시도해보세요:**
1. 프로필에서 현재 복용 중인 약물/영양제를 등록해주세요
2. "${items[0]}이랑 [다른 약물/영양제] 같이 먹어도 돼?" 처럼 질문해주세요`;
  }, []);

  // 확인 메시지 생성
  const generateConfirmationMessage = useCallback((pending: PendingInteraction): string => {
    const parts: string[] = [];

    if (pending.multipleMatches && Object.keys(pending.multipleMatches).length > 0) {
      const matchEntries = Object.entries(pending.multipleMatches);
      const summary = matchEntries.map(([name, candidates]) => `"${name}" (${candidates.length}개)`).join(', ');
      return `입력하신 항목에 대해 여러 제품이 검색되었습니다.\n\n${summary}\n\n아래에서 정확한 제품을 선택해주세요.`;
    }

    if (pending.includeProfile === 'neutral') {
      parts.push('프로필을 포함해서 분석할까요?\n');
      parts.push('### 입력만 분석');
      if (pending.entities.drugs.length > 0) parts.push(`**약물:** ${pending.entities.drugs.join(', ')}`);
      if (pending.entities.supplements.length > 0) parts.push(`**영양제:** ${pending.entities.supplements.join(', ')}`);
      if (pending.entities.foods.length > 0) parts.push(`**음식:** ${pending.entities.foods.join(', ')}`);

      parts.push('\n### 프로필 포함 분석');
      const mergedDrugsWithProfile = [...new Set([...pending.entities.drugs, ...pending.profileDrugs])];
      const mergedSupplementsWithProfile = [...new Set([...pending.entities.supplements, ...pending.profileSupplements])];

      if (mergedDrugsWithProfile.length > 0) parts.push(`**약물:** ${mergedDrugsWithProfile.join(', ')}`);
      if (mergedSupplementsWithProfile.length > 0) parts.push(`**영양제:** ${mergedSupplementsWithProfile.join(', ')}`);
      if (pending.entities.foods.length > 0) parts.push(`**음식:** ${pending.entities.foods.join(', ')}`);
      if (pending.profileConditions.length > 0) parts.push(`**질환:** ${pending.profileConditions.join(', ')}`);
      if (pending.age) parts.push(`**나이:** ${pending.age}세`);
      if (pending.gender) {
        const genderText = pending.gender === 'male' ? '남성' : pending.gender === 'female' ? '여성' : '기타';
        parts.push(`**성별:** ${genderText}`);
      }
      parts.push('\n아래 버튼을 선택해주세요.');
    } else {
      parts.push('다음 정보로 상호작용을 분석할까요?\n');
      if (pending.mergedDrugs.length > 0) parts.push(`### 약물\n${pending.mergedDrugs.join(', ')}`);
      if (pending.mergedSupplements.length > 0) parts.push(`### 영양제\n${pending.mergedSupplements.join(', ')}`);
      if (pending.entities.foods.length > 0) parts.push(`### 음식\n${pending.entities.foods.join(', ')}`);

      const userInfoParts: string[] = [];
      if (pending.profileConditions.length > 0) userInfoParts.push(`질환: ${pending.profileConditions.join(', ')}`);
      if (pending.age) userInfoParts.push(`나이: ${pending.age}세`);
      if (pending.gender) {
        const genderText = pending.gender === 'male' ? '남성' : pending.gender === 'female' ? '여성' : '기타';
        userInfoParts.push(`성별: ${genderText}`);
      }
      if (userInfoParts.length > 0) parts.push(`\n---\n${userInfoParts.join(' | ')}`);
      parts.push('\n아래 버튼을 선택해주세요.');
    }

    return parts.join('\n');
  }, []);

  // SSE 분석 실행
  const executeInteractionCheck = useCallback(async (
    pending: PendingInteraction
  ): Promise<{ content: string; steps: string[]; analysisSteps: AnalysisStepDetail[] }> => {
    const steps: string[] = [];
    const analysisSteps: AnalysisStepDetail[] = [];
    setThinkingSteps([]);
    setLiveAnalysisSteps([]);
    setStreamingContent('');
    setIsStreaming(false);
    setIsThinking(true);

    return new Promise((resolve) => {
      const sseRequest = {
        drugs: pending.mergedDrugs,
        supplements: pending.mergedSupplements,
        foods: pending.entities.foods,
        conditions: pending.profileConditions,
        user_query: pending.originalQuery,
        mode: analysisMode,
        include_profile: pending.includeProfile !== 'false',
        user_input_drugs: pending.entities.drugs,
        user_input_supplements: pending.entities.supplements,
      };

      let finalResult: SSEResultEvent | null = null;
      let streamedContent = '';
      let streamStarted = false;

      const abort = interactionSSE.stream(
        sseRequest,
        (event: SSEProgressEvent) => {
          if (event.status === 'in_progress') {
            steps.push(event.message);
            setThinkingSteps([...steps]);
            if (event.message.includes('AI 분석')) setIsStreaming(true);
          } else if (event.status === 'completed') {
            const stepDetail: AnalysisStepDetail = {
              step: event.step,
              message: event.message,
              status: event.status,
              details: event.details
            };
            analysisSteps.push(stepDetail);
            setLiveAnalysisSteps([...analysisSteps]);

            if (event.message.startsWith('✅')) {
              steps.push(event.message);
              setThinkingSteps([...steps]);
            }
          }
        },
        (event: SSEResultEvent) => {
          finalResult = event;
          abortControllerRef.current = null;
          setIsThinking(false);
          setIsStreaming(false);

          let content = '';
          if (streamedContent) {
            content = streamedContent;
          } else if (event.report && typeof event.report === 'object') {
            const report = event.report as InteractionReport;
            content = report.markdown_content || convertReportToMarkdown(report, event.raw_data);
          } else if (event.report && typeof event.report === 'string') {
            content = event.report;
          } else {
            content = '상호작용 분석 결과를 가져왔으나 보고서 생성에 실패했습니다.\n\n' + JSON.stringify(event.raw_data, null, 2);
          }

          resolve({ content, steps, analysisSteps });
        },
        (error: string) => {
          abortControllerRef.current = null;
          setIsThinking(false);
          setIsStreaming(false);
          resolve({ content: `상호작용 분석 중 오류가 발생했습니다: ${error}`, steps, analysisSteps });
        },
        (token: string) => {
          if (!streamStarted) {
            streamStarted = true;
            setIsStreaming(true);
            setIsLoading(false);
          }
          if (token) {
            streamedContent += token;
            setStreamingContent(streamedContent);
          }
        }
      );

      abortControllerRef.current = abort;

      setTimeout(() => {
        if (!finalResult) {
          abort();
          setIsThinking(false);
          setIsStreaming(false);
          resolve({ content: '상호작용 분석 시간이 초과되었습니다. 다시 시도해주세요.', steps, analysisSteps });
        }
      }, 180000);
    });
  }, [analysisMode]);

  // 분석 실행 공통 핸들러
  const runAnalysis = useCallback(async (pending: PendingInteraction) => {
    setIsLoading(true);
    isCancelledRef.current = false;
    setPendingInteraction(null);

    const { content, steps, analysisSteps } = await executeInteractionCheck(pending);

    if (isCancelledRef.current) return;

    const assistantMessage: Message = createAssistantMessage(content, { thinkingSteps: steps, analysisSteps });
    const finalMessages = [...messages, assistantMessage];
    onUpdateSession(finalMessages);
    setIsLoading(false);
    setThinkingSteps([]);
  }, [messages, onUpdateSession, executeInteractionCheck]);

  // 핸들러들
  const handleConfirmAnalysis = useCallback(() => {
    if (pendingInteraction) runAnalysis(pendingInteraction);
  }, [pendingInteraction, runAnalysis]);

  const handleAnalyzeWithProfile = useCallback(() => {
    if (!pendingInteraction) return;
    runAnalysis({
      ...pendingInteraction,
      includeProfile: 'true',
      mergedDrugs: [...new Set([...pendingInteraction.entities.drugs, ...pendingInteraction.profileDrugs])],
      mergedSupplements: [...new Set([...pendingInteraction.entities.supplements, ...pendingInteraction.profileSupplements])],
    });
  }, [pendingInteraction, runAnalysis]);

  const handleAnalyzeInputOnly = useCallback(() => {
    if (!pendingInteraction) return;
    runAnalysis({
      ...pendingInteraction,
      includeProfile: 'false',
      mergedDrugs: [...pendingInteraction.entities.drugs],
      mergedSupplements: [...pendingInteraction.entities.supplements],
    });
  }, [pendingInteraction, runAnalysis]);

  const handleCancelAnalysis = useCallback(() => {
    setPendingInteraction(null);
  }, []);

  const handleProductSelect = useCallback((userInput: string, productName: string) => {
    if (!pendingInteraction) return;
    setPendingInteraction(prev => prev ? {
      ...prev,
      selectedProducts: { ...prev.selectedProducts, [userInput]: productName }
    } : prev);
  }, [pendingInteraction]);

  const handleProceedWithSelectedProducts = useCallback(() => {
    if (!pendingInteraction) return;

    const updatedEntities = { ...pendingInteraction.entities };
    if (pendingInteraction.selectedProducts) {
      updatedEntities.drugs = pendingInteraction.entities.drugs.map(drug =>
        pendingInteraction.selectedProducts?.[drug] || drug
      );
      updatedEntities.supplements = pendingInteraction.entities.supplements.map(supp =>
        pendingInteraction.selectedProducts?.[supp] || supp
      );
    }

    const updatedPending: PendingInteraction = {
      ...pendingInteraction,
      entities: updatedEntities,
      mergedDrugs: pendingInteraction.mergedDrugs.map(drug => pendingInteraction.selectedProducts?.[drug] || drug),
      mergedSupplements: pendingInteraction.mergedSupplements.map(supp => pendingInteraction.selectedProducts?.[supp] || supp),
      multipleMatches: undefined,
    };

    setPendingInteraction(updatedPending);
    return generateConfirmationMessage(updatedPending);
  }, [pendingInteraction, generateConfirmationMessage]);

  const handleAbortRequest = useCallback(() => {
    isCancelledRef.current = true;
    if (abortControllerRef.current) {
      abortControllerRef.current();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setIsThinking(false);
    setThinkingSteps([]);
  }, []);

  return {
    // 상태
    pendingInteraction,
    setPendingInteraction,
    isLoading,
    setIsLoading,
    thinkingSteps,
    isThinking,
    setIsThinking,
    liveAnalysisSteps,
    streamingContent,
    isStreaming,

    // 메시지 생성
    prepareInteractionCheck,
    generateInsufficientItemsMessage,
    generateConfirmationMessage,

    // 핸들러
    handleConfirmAnalysis,
    handleAnalyzeWithProfile,
    handleAnalyzeInputOnly,
    handleCancelAnalysis,
    handleProductSelect,
    handleProceedWithSelectedProducts,
    handleAbortRequest,
  };
};
