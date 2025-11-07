// 메시지 타입
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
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
  conditions: string[];
}

// 약물 점검 레포트 타입
export interface MedicationReport {
  medications: string[];
  supplements: string[];
  conditions: string[];
  generatedAt: Date;
}

// 의도 타입
export type Intent = 
  | 'interaction_check'      // 비로그인 상호작용
  | 'personalized_check'     // 로그인 상호작용
  | 'simple_query'           // 단일 정보 조회
  | 'general_info'           // 일상 대화
  | 'out_of_scope';          // 범위 외

// 엔티티 타입
export interface Entities {
  drugs: string[];
  supplements: string[];
  foods: string[];
}

// 의도 분류 결과
export interface IntentClassification {
  intent: Intent;
  entities: Entities;
  is_logged_in: boolean;
}
