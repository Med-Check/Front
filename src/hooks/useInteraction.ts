import { useState, useCallback } from 'react';
import { interactionSSE } from '../services/api';

interface AnalysisStep {
  step: number;
  message: string;
  status: 'in_progress' | 'completed';
  details?: any;
}

interface PendingInteraction {
  medications: string[];
  supplements: string[];
  hasProfileData: boolean;
}

export const useInteraction = () => {
  const [pendingInteraction, setPendingInteraction] = useState<PendingInteraction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [liveAnalysisSteps, setLiveAnalysisSteps] = useState<AnalysisStep[]>([]);
  const [thinkingSteps, setThinkingSteps] = useState<string[]>([]);
  const [isThinking, setIsThinking] = useState(false);

  const prepareInteractionCheck = useCallback((
    medications: string[],
    supplements: string[],
    hasProfileData: boolean
  ) => {
    setPendingInteraction({ medications, supplements, hasProfileData });
  }, []);

  const handleConfirmAnalysis = useCallback(async (
    mode: 'simple' | 'thinking' = 'simple',
    includeProfile: boolean = false
  ) => {
    if (!pendingInteraction) return null;

    setIsLoading(true);
    setIsStreaming(false);
    setStreamingContent('');
    setLiveAnalysisSteps([]);
    setThinkingSteps([]);

    return new Promise((resolve, reject) => {
      const cancel = interactionSSE.stream(
        {
          medications: pendingInteraction.medications,
          supplements: pendingInteraction.supplements,
          mode,
        },
        {
          onProgress: (step, message) => {
            setLiveAnalysisSteps((prev) => [
              ...prev.filter((s) => s.step !== step),
              { step, message, status: 'in_progress' },
            ]);
          },
          onStream: (content) => {
            setIsStreaming(true);
            setStreamingContent((prev) => prev + content);
          },
          onResult: (result) => {
            setIsLoading(false);
            setIsStreaming(false);
            setPendingInteraction(null);
            resolve(result);
          },
          onError: (error) => {
            setIsLoading(false);
            setIsStreaming(false);
            reject(new Error(error));
          },
        }
      );

      return cancel;
    });
  }, [pendingInteraction]);

  const cancelAnalysis = useCallback(() => {
    setPendingInteraction(null);
    setIsLoading(false);
    setIsStreaming(false);
  }, []);

  return {
    pendingInteraction,
    isLoading,
    isStreaming,
    streamingContent,
    liveAnalysisSteps,
    thinkingSteps,
    isThinking,
    prepareInteractionCheck,
    handleConfirmAnalysis,
    cancelAnalysis,
  };
};
