// 레거시 훅 - useInteraction으로 마이그레이션 권장
import { useState, useCallback } from 'react';
import { interactionSSE } from '../services/api';

export const useInteractionCheck = () => {
  const [isChecking, setIsChecking] = useState(false);

  const checkInteraction = useCallback(async (
    medications: string[],
    supplements: string[]
  ) => {
    setIsChecking(true);

    return new Promise((resolve, reject) => {
      interactionSSE.stream(
        { medications, supplements, mode: 'simple' },
        {
          onResult: (result) => {
            setIsChecking(false);
            resolve(result);
          },
          onError: (error) => {
            setIsChecking(false);
            reject(new Error(error));
          },
        }
      );
    });
  }, []);

  return { checkInteraction, isChecking };
};
