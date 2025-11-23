import { useState, useCallback } from 'react';
import { IntentClassification } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const useIntentClassifier = () => {
  const [isClassifying, setIsClassifying] = useState(false);

  const classifyIntent = useCallback(async (userInput: string): Promise<IntentClassification | null> => {
    setIsClassifying(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/intent/classify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ user_input: userInput }),
      });

      if (!response.ok) {
        throw new Error('의도 분류 실패');
      }

      return await response.json();
    } catch (error) {
      console.error('Intent classification error:', error);
      return null;
    } finally {
      setIsClassifying(false);
    }
  }, []);

  return { classifyIntent, isClassifying };
};
