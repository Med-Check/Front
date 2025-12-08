import { useState } from 'react';
import { intentApi, IntentClassificationResult } from '../services/api';

/**
 * 의도 분류 커스텀 훅
 * 사용자 입력을 분석하여 의도를 분류하는 로직을 캡슐화
 */
export const useIntentClassifier = () => {
  const [isClassifying, setIsClassifying] = useState(false);

  const classifyIntent = async (userInput: string): Promise<IntentClassificationResult | null> => {
    setIsClassifying(true);
    try {
      const result = await intentApi.classify(userInput);
      return result;
    } catch (error) {
      console.error('의도 분류 실패:', error);
      return null;
    } finally {
      setIsClassifying(false);
    }
  };

  return {
    classifyIntent,
    isClassifying,
  };
};
