import React from 'react';
import { ChevronDown, ChevronRight, Sparkles } from 'lucide-react';
import { AnalysisStepDetail } from '../../types';
import { LiveStepDetails } from '../common';

interface AnalysisAccordionProps {
  thinkingSteps: string[];
  liveAnalysisSteps: AnalysisStepDetail[];
  isThinking: boolean;
  setIsThinking: (value: boolean) => void;
  isLoading: boolean;
  isStreaming: boolean;
}

const AnalysisAccordion: React.FC<AnalysisAccordionProps> = ({
  thinkingSteps,
  liveAnalysisSteps,
  isThinking,
  setIsThinking,
  isLoading,
  isStreaming,
}) => {
  if (thinkingSteps.length === 0 || (!isLoading && !isStreaming)) return null;

  return (
    <div className="flex items-start space-x-3">
      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
        AI
      </div>
      <div className="flex-1">
        <div className="bg-gray-100 rounded-lg overflow-hidden">
          <button
            onClick={() => setIsThinking(!isThinking)}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-indigo-600 hover:bg-gray-200 transition-colors"
          >
            <div className="flex items-center space-x-2">
              {isLoading && !isStreaming && (
                <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              )}
              <Sparkles className="w-4 h-4" />
              <span>{isLoading && !isStreaming ? '분석 중...' : '분석 과정 보기'}</span>
            </div>
            {isThinking ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          {isThinking && (
            <div className="px-4 pb-3 space-y-1 text-sm border-t border-gray-200">
              {thinkingSteps.map((step, index) => {
                const stepDetail = liveAnalysisSteps.find(
                  s => s.message === step || s.message.includes(step.replace(/^(📋|💊|🔍|📊|⚡|🧠|✨|✅)\s*/, ''))
                );
                const isCurrentStep = index === thinkingSteps.length - 1 && !step.startsWith('✅') && isLoading && !isStreaming;

                return (
                  <div key={index} className="pt-2">
                    <div className={`flex items-center space-x-2 ${
                      isCurrentStep ? 'text-indigo-600 font-medium' : step.startsWith('✅') ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      <span className="text-xs">{index + 1}.</span>
                      <span>{step}</span>
                      {isCurrentStep && (
                        <div className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                      )}
                    </div>
                    {stepDetail?.details && <LiveStepDetails step={stepDetail} />}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisAccordion;
