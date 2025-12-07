import React from 'react';
import ReactMarkdown from 'react-markdown';

interface StreamingMessageProps {
  content: string;
  isStreaming: boolean;
}

const StreamingMessage: React.FC<StreamingMessageProps> = ({ content, isStreaming }) => {
  if (!isStreaming) return null;

  return (
    <div className="flex items-start space-x-3">
      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
        AI
      </div>
      <div className="flex-1 max-w-3xl">
        <div className="rounded-lg p-4 bg-gray-100 text-gray-800">
          <div className="markdown-content">
            {content ? (
              <>
                <ReactMarkdown>{content}</ReactMarkdown>
                <span className="animate-pulse text-indigo-500">▋</span>
              </>
            ) : (
              <div className="flex items-center space-x-2 text-sm text-green-600">
                <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                <span className="font-medium">AI가 분석 보고서를 작성하고 있어요...</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamingMessage;
