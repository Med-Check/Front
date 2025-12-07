import React from 'react';
import { Send, Square } from 'lucide-react';

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  isLoading: boolean;
  analysisMode: 'simple' | 'thinking';
  setAnalysisMode: (mode: 'simple' | 'thinking') => void;
  onSend: () => void;
  onAbort: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  input,
  setInput,
  isLoading,
  analysisMode,
  setAnalysisMode,
  onSend,
  onAbort,
}) => {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="border-t border-gray-200 p-4 bg-white fixed bottom-0 right-0 left-0" style={{ left: '320px' }}>
      <div className="flex items-end space-x-2">
        <div className="relative">
          <select
            value={analysisMode}
            onChange={(e) => setAnalysisMode(e.target.value as 'simple' | 'thinking')}
            className="appearance-none border border-gray-300 rounded-lg px-3 py-3 pr-8 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer disabled:bg-gray-100 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            <option value="simple">빠른 모드</option>
            <option value="thinking">정확 모드</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="메시지를 입력하세요..."
          className="flex-1 resize-none border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-h-32"
          rows={1}
          disabled={isLoading}
        />

        {isLoading ? (
          <button
            onClick={onAbort}
            className="bg-red-500 text-white p-3 rounded-lg hover:bg-red-600 transition-colors"
            title="요청 취소"
          >
            <Square className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={onSend}
            disabled={!input.trim()}
            className="bg-indigo-600 text-white p-3 rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="mt-2 text-xs text-gray-500">
        {analysisMode === 'simple' ? (
          <span>⚡ 빠른 모드: 1회 분석 (빠르고 효율적)</span>
        ) : (
          <span>🧠 정확 모드: 3단계 분석 (느리지만 정확)</span>
        )}
      </div>
    </div>
  );
};

export default ChatInput;
