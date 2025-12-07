// 분석 단계별 상세 정보
export interface AnalysisStepDetail {
  step: number;
  message: string;
  status: 'in_progress' | 'completed';
  details?: {
    // Step 1: 프로필 확인
    profile_drugs?: string[];
    profile_supplements?: string[];
    profile_conditions?: string[];
    input_drugs?: string[];
    input_supplements?: string[];
    input_foods?: string[];
    merged_drugs?: string[];
    merged_supplements?: string[];
    include_profile?: boolean;
    // Step 2: 약물/영양제 매핑
    drug_mappings?: Record<string, { drugbank_ids: string[]; product_name: string }>;
    supplement_mappings?: Record<string, { drugbank_ids: string[]; product_name: string }>;
    total_drugbank_ids?: number;
    mapped_ingredients?: string[];
    unmapped_ingredients?: string[];
    // Step 3: DrugBank 조회
    found_drugs_count?: number;
    found_drugs?: Array<{ name: string; drugbank_id: string }>;
    drugbank_interactions_count?: number;
    categories_count?: number;
    food_interactions_count?: number;
    contraindications_count?: number;
    populations_count?: number;
    // Step 4: FAERS 분석
    faers_reports_count?: number;
    serious_reports_count?: number;
    found_supplements_count?: number;
  };
}

// 메시지 타입
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  thinkingSteps?: string[];  // 생각하는 과정 (Gemini 스타일)
  analysisSteps?: AnalysisStepDetail[];  // 분석 단계별 상세 정보
}

// 채팅 세션 타입
export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

// 사용자 프로필 타입
export interface UserProfile {
  name: string;
  age: number | null;
  gender: 'male' | 'female' | 'other' | null;
  medications: string[];
  supplements: string[];
  foods: string[];       // 자주 먹는 음식
  conditions: string[];
}

// 약물 점검 레포트 타입
export interface MedicationReport {
  medications: string[];
  supplements: string[];
  conditions: string[];
  generatedAt: Date;
}

// 약물 상세 정보 (Thinking 모드용)
export interface DrugInfo {
  name: string;
  indication?: string;  // 적응증
  mechanism?: string;   // 작용 기전
  half_life?: string;   // 반감기
  cautions?: string[];  // 주의사항
}

// 개인 맞춤 분석 타입 (질환/나이/성별 관련)
export interface PersonalAnalysis {
  topic: string;           // 질환명/나이/성별
  level: 'RED' | 'YELLOW'; // 위험도
  drug: string;            // 해당 약물명
  reason: string;          // 근거 설명
  recommendation: string;  // 권장사항
}

// 약물 상호작용 보고서 JSON 타입 (chain.py 기반)
export interface InteractionReport {
  overall_level: 'RED' | 'YELLOW' | 'GREEN';
  summary: string;
  details: string[];
  actions: string[];
  per_pair?: Array<{
    pair: string[];
    level: string;
    bullets: string[];
    sources: string[];
  }>;
  personal_analysis?: PersonalAnalysis[];  // 개인 맞춤 분석 (질환/나이/성별)
  sources: string[];
  drug_info?: DrugInfo[];  // Thinking 모드 약물 상세 정보
  disclaimer: string;
  markdown_content?: string;  // Simple 모드 스트리밍 마크다운 (선택적)
}

// 의도 타입
export type Intent =
  | 'interaction_check'      // 비로그인 상호작용
  | 'personalized_check'     // 로그인 상호작용
  | 'simple_query'           // 단일 정보 조회
  | 'general_info'           // 일상 대화
  | 'greeting'               // 인사말
  | 'out_of_scope';          // 범위 외

// 엔티티 타입
export interface Entities {
  drugs: string[];
  supplements: string[];
  foods: string[];
}

// 프로필 포함 여부
export type IncludeProfile = 'true' | 'false' | 'neutral';

// 질문 유형 (general_question일 때)
export type QueryType = 'product' | 'ingredient' | null;

// 의도 분류 결과
export interface IntentClassification {
  intent: Intent;
  entities: Entities;
  is_logged_in: boolean;
  include_profile: IncludeProfile;
  query_type?: QueryType;
}
