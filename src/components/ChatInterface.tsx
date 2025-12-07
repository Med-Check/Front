import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChatSession, Message, IntentClassification, UserProfile, Intent, IncludeProfile, QueryType } from '../types';
import ChatMessage from './ChatMessage';
import { AnalysisAccordion, StreamingMessage, LoadingIndicator, InteractionButtons, ProductSelectionUI, ChatInput } from './chat';
import { intentApi, chatLLMApi } from '../services/api';
import { useInteraction, useProductSelection, PendingInteraction } from '../hooks';
import { createAssistantMessage, getGreetingMessage, getOutOfScopeMessage } from '../utils/messageHelpers';

interface ChatInterfaceProps {
  session: ChatSession;
  onUpdateSession: (sessionId: string, messages: Message[]) => void;
  userProfile?: UserProfile;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  session,
  onUpdateSession,
  userProfile,
}) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>(session.messages);
  const [analysisMode, setAnalysisMode] = useState<'simple' | 'thinking'>('simple');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 메시지 추가 헬퍼
  const addAssistantMessage = useCallback((content: string) => {
    const message = createAssistantMessage(content);
    setMessages(prev => {
      const finalMessages = [...prev, message];
      onUpdateSession(session.id, finalMessages);
      return finalMessages;
    });
  }, [session.id, onUpdateSession]);

  // 세션 업데이트 핸들러
  const handleUpdateSession = useCallback((newMessages: Message[]) => {
    setMessages(newMessages);
    onUpdateSession(session.id, newMessages);
  }, [session.id, onUpdateSession]);

  // 상호작용 훅
  const {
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
    prepareInteractionCheck,
    generateInsufficientItemsMessage,
    generateConfirmationMessage,
    handleConfirmAnalysis,
    handleAnalyzeWithProfile,
    handleAnalyzeInputOnly,
    handleCancelAnalysis,
    handleProductSelect: handleInteractionProductSelect,
    handleProceedWithSelectedProducts,
    handleAbortRequest,
  } = useInteraction({
    userProfile,
    analysisMode,
    messages,
    onUpdateSession: handleUpdateSession,
  });

  // 제품 선택 훅
  const {
    pendingProductSelection,
    setPendingProductSelection,
    handleSimpleQuery,
    handleProductSelection,
    handleProductButtonClick,
    handleDropdownProductSelect,
    handleDropdownProductConfirm,
    handleProductSelectionCancel,
  } = useProductSelection({
    messages,
    onAddMessage: addAssistantMessage,
    setIsLoading,
  });

  useEffect(() => {
    setMessages(session.messages);
  }, [session.id, session.messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 의도 분류
  const classifyIntent = async (userInput: string): Promise<IntentClassification> => {
    try {
      const result = await intentApi.classify(userInput);
      const intentMap: Record<string, Intent> = {
        'interaction_check': 'interaction_check',
        'general_question': 'simple_query',
        'drug_recommendation': 'out_of_scope',
        'profile_update': 'general_info',
        'greeting': 'greeting',
        'general_chat': 'out_of_scope',
      };
      return {
        intent: intentMap[result.intent] || 'out_of_scope',
        entities: {
          drugs: result.entities.medications || [],
          supplements: result.entities.supplements || [],
          foods: result.entities.foods || []
        },
        is_logged_in: false,
        include_profile: (result.include_profile as IncludeProfile) || 'neutral',
        query_type: (result.query_type as QueryType) || null
      };
    } catch (error) {
      throw error;
    }
  };

  // 취소 핸들러
  const handleCancel = useCallback(() => {
    handleCancelAnalysis();
    addAssistantMessage('분석이 취소되었습니다. 다른 질문이 있으시면 말씀해주세요!');
  }, [handleCancelAnalysis, addAssistantMessage]);

  // 수정 요청 핸들러
  const handleRequestModification = useCallback(() => {
    if (!pendingInteraction) return;
    addAssistantMessage('어떤 항목을 수정하시겠어요? 예를 들어:\n- "타이레놀 빼줘"\n- "비타민C 추가해줘"\n- "오메가3 대신 철분으로 바꿔줘"\n\n수정할 내용을 말씀해주세요.');
  }, [pendingInteraction, addAssistantMessage]);

  // 수정 입력 처리
  const handleModificationInput = async (userInput: string) => {
    if (!pendingInteraction) return;

    setIsLoading(true);

    try {
      const result = await chatLLMApi.parseModification({
        user_input: userInput,
        current_drugs: pendingInteraction.mergedDrugs,
        current_supplements: pendingInteraction.mergedSupplements,
        current_foods: pendingInteraction.entities.foods
      });

      if (result.understood) {
        const updatedPending: PendingInteraction = {
          ...pendingInteraction,
          mergedDrugs: result.drugs || [],
          mergedSupplements: result.supplements || [],
          entities: { ...pendingInteraction.entities, foods: result.foods || [] },
        };
        setPendingInteraction(updatedPending);
        addAssistantMessage(`수정했습니다!\n\n${generateConfirmationMessage(updatedPending)}`);
      } else {
        addAssistantMessage(result.message || '수정 요청을 이해하지 못했습니다. 다시 말씀해주세요.');
      }
    } catch (error) {
      addAssistantMessage('수정 처리 중 오류가 발생했습니다. 다시 시도해주세요.');
    }

    setIsLoading(false);
  };

  // 선택 제품으로 진행
  const handleProceed = useCallback(() => {
    const message = handleProceedWithSelectedProducts();
    if (message) {
      addAssistantMessage(`제품을 선택했습니다.\n\n${message}`);
    }
  }, [handleProceedWithSelectedProducts, addAssistantMessage]);

  // 요청 취소 핸들러
  const handleAbort = useCallback(() => {
    handleAbortRequest();
    addAssistantMessage('요청이 취소되었습니다.');
  }, [handleAbortRequest, addAssistantMessage]);

  // 메인 핸들러
  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    const userInput = input.trim();
    setInput('');
    setIsLoading(true);

    if (pendingInteraction && !pendingInteraction.multipleMatches) {
      onUpdateSession(session.id, updatedMessages);
      await handleModificationInput(userInput);
      return;
    }

    if (pendingInteraction && pendingInteraction.multipleMatches) {
      setPendingInteraction(null);
    }

    if (pendingProductSelection) {
      const selectionResult = await handleProductSelection(userInput);
      if (selectionResult) {
        const assistantMessage = createAssistantMessage(selectionResult);
        const finalMessages = [...updatedMessages, assistantMessage];
        setMessages(finalMessages);
        onUpdateSession(session.id, finalMessages);
        setIsLoading(false);
        return;
      }
      setPendingProductSelection(null);
    }

    try {
      const classification = await classifyIntent(userInput);
      let assistantResponse: string;

      switch (classification.intent) {
        case 'interaction_check':
          const pending = await prepareInteractionCheck(classification.entities, userInput, classification.include_profile || 'neutral');
          const totalItems = pending.mergedDrugs.length + pending.mergedSupplements.length + pending.entities.foods.length;
          if (totalItems < 2) {
            assistantResponse = generateInsufficientItemsMessage(pending);
          } else {
            setPendingInteraction(pending);
            assistantResponse = generateConfirmationMessage(pending);
          }
          break;

        case 'simple_query':
          assistantResponse = await handleSimpleQuery(userInput, classification.entities);
          break;

        case 'greeting':
          assistantResponse = getGreetingMessage();
          break;

        case 'general_info':
        case 'out_of_scope':
          assistantResponse = getOutOfScopeMessage();
          break;

        default:
          assistantResponse = "요청을 처리할 수 없습니다.";
      }

      const assistantMessage = createAssistantMessage(assistantResponse);
      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);
      onUpdateSession(session.id, finalMessages);
      setIsLoading(false);
    } catch (error) {
      const errorMessage = createAssistantMessage('오류가 발생했습니다. 다시 시도해주세요.');
      const finalMessages = [...updatedMessages, errorMessage];
      setMessages(finalMessages);
      onUpdateSession(session.id, finalMessages);
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 overflow-y-auto p-6 space-y-4" style={{ maxHeight: 'calc(100vh - 200px)' }}>
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-700 mb-2">MEDCHECK에 오신 것을 환영합니다</h2>
              <p className="text-gray-500">약물, 영양제, 질환에 대해 궁금한 점을 물어보세요.</p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}

            <AnalysisAccordion
              thinkingSteps={thinkingSteps}
              liveAnalysisSteps={liveAnalysisSteps}
              isThinking={isThinking}
              setIsThinking={setIsThinking}
              isLoading={isLoading}
              isStreaming={isStreaming}
            />

            <LoadingIndicator
              isLoading={isLoading}
              hasThinkingSteps={thinkingSteps.length > 0}
            />

            <StreamingMessage
              content={streamingContent}
              isStreaming={isStreaming}
            />

            {pendingInteraction && (
              <InteractionButtons
                pendingInteraction={pendingInteraction}
                isLoading={isLoading}
                onConfirm={handleConfirmAnalysis}
                onAnalyzeWithProfile={handleAnalyzeWithProfile}
                onAnalyzeInputOnly={handleAnalyzeInputOnly}
                onRequestModification={handleRequestModification}
                onCancel={handleCancel}
                onProductSelect={handleInteractionProductSelect}
                onProceedWithSelectedProducts={handleProceed}
              />
            )}

            <ProductSelectionUI
              pendingProductSelection={pendingProductSelection}
              isLoading={isLoading}
              onButtonClick={handleProductButtonClick}
              onDropdownSelect={handleDropdownProductSelect}
              onDropdownConfirm={handleDropdownProductConfirm}
              onCancel={handleProductSelectionCancel}
            />

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <ChatInput
        input={input}
        setInput={setInput}
        isLoading={isLoading}
        analysisMode={analysisMode}
        setAnalysisMode={setAnalysisMode}
        onSend={handleSendMessage}
        onAbort={handleAbort}
      />
    </div>
  );
};

export default ChatInterface;
