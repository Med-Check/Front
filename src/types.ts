export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface UserProfile {
  name: string;
  age: number | null;
  gender: 'male' | 'female' | 'other' | null;
  medications: string[];
  supplements: string[];
}
