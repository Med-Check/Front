import React from 'react';

interface LoadingIndicatorProps {
  isLoading: boolean;
  hasThinkingSteps: boolean;
}

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ isLoading, hasThinkingSteps }) => {
  if (!isLoading || hasThinkingSteps) return null;

  return (
    <div className="flex items-start space-x-3">
      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
        AI
      </div>
      <div className="flex-1 bg-gray-100 rounded-lg p-4">
        <div className="flex space-x-2">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
};

export default LoadingIndicator;
