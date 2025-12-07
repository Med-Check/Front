import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Message } from '../types';
import { StepDetails } from './common';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const [isThinkingOpen, setIsThinkingOpen] = useState(false);
  const hasThinkingSteps = message.thinkingSteps && message.thinkingSteps.length > 0;
  const hasAnalysisSteps = message.analysisSteps && message.analysisSteps.length > 0;

  return (
    <div className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0 ${
        isUser ? 'bg-gray-600 text-white' : 'bg-indigo-600 text-white'
      }`}>
        {isUser ? 'U' : 'AI'}
      </div>
      <div className={`flex-1 max-w-3xl ${isUser ? 'flex justify-end' : ''}`}>
        <div>
          {/* 분석 과정 보기 버튼 */}
          {(hasThinkingSteps || hasAnalysisSteps) && !isUser && (
            <button
              onClick={() => setIsThinkingOpen(!isThinkingOpen)}
              className="flex items-center space-x-2 text-sm text-indigo-600 hover:text-indigo-800 mb-2 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>분석 과정 보기</span>
              {isThinkingOpen ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          )}

          {/* 분석 과정 상세 내용 (새로운 아코디언 UI) */}
          {hasAnalysisSteps && isThinkingOpen && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 mb-2 text-sm">
              <div className="space-y-2">
                {message.analysisSteps!.filter(s => s.status === 'completed').map((step, index) => (
                  <div key={index}>
                    <div className={`flex items-center space-x-2 ${
                      step.message.startsWith('✅') ? 'text-green-600' : 'text-gray-700'
                    }`}>
                      <span className="text-xs text-gray-400">{step.step}.</span>
                      <span className="font-medium">{step.message}</span>
                    </div>
                    {/* 단계별 상세 정보 아코디언 */}
                    <StepDetails step={step} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 기존 thinkingSteps (analysisSteps가 없을 때만) */}
          {hasThinkingSteps && !hasAnalysisSteps && isThinkingOpen && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 mb-2 text-sm">
              <div className="space-y-1">
                {message.thinkingSteps!.map((step, index) => (
                  <div
                    key={index}
                    className={`flex items-center space-x-2 ${
                      step.startsWith('✅') ? 'text-green-600' : 'text-gray-600'
                    }`}
                  >
                    <span className="text-xs text-gray-400">{index + 1}.</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 메시지 내용 */}
          <div className={`rounded-lg p-4 ${
            isUser ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-800'
          }`}>
            {isUser ? (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            ) : (
              <div className="markdown-content">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
            )}
          </div>
          <p className={`text-xs text-gray-400 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
            {new Date(message.timestamp).toLocaleTimeString('ko-KR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
