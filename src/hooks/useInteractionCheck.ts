import { useState, useCallback } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface InteractionResult {
  level: 'RED' | 'YELLOW' | 'GREEN';
  summary: string;
  details: string[];
}

export const useInteractionCheck = () => {
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<InteractionResult | null>(null);

  const checkInteraction = useCallback(async (
    medications: string[],
    supplements: string[]
  ): Promise<InteractionResult | null> => {
    setIsChecking(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/interaction/check`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ medications, supplements }),
      });

      if (!response.ok) {
        throw new Error('상호작용 체크 실패');
      }

      const data = await response.json();
      setResult(data);
      return data;
    } catch (error) {
      console.error('Interaction check error:', error);
      return null;
    } finally {
      setIsChecking(false);
    }
  }, []);

  return { checkInteraction, isChecking, result };
};
