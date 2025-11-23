export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  thinkingSteps?: string[];
}

export interface UserProfile {
  name: string;
  age: number | null;
  gender: 'male' | 'female' | 'other' | null;
  medications: string[];
  supplements: string[];
  foods?: string[];
  conditions?: string[];
}

export type Intent =
  | 'interaction_check'
  | 'personalized_check'
  | 'simple_query'
  | 'general_info'
  | 'greeting'
  | 'out_of_scope';

export interface IntentClassification {
  intent: Intent;
  entities: {
    medications?: string[];
    supplements?: string[];
  };
  is_logged_in: boolean;
}
