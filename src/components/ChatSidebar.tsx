import React from 'react';
import { Plus, MessageSquare } from 'lucide-react';
import { ChatSession } from '../types';

interface ChatSidebarProps {
  isOpen: boolean;
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onNewChat: () => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({
  isOpen,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
}) => {
  if (!isOpen) return null;

  return (
    <div className="w-80 bg-gray-900 text-white flex flex-col fixed left-0 top-0 h-screen">
      {/* New Chat Button */}
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-3 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">새로운 대화</span>
        </button>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {sessions.map((session) => (
          <button
            key={session.id}
            onClick={() => onSelectSession(session.id)}
            className={`w-full text-left p-3 rounded-lg transition-colors flex items-start space-x-3 ${
              currentSessionId === session.id
                ? 'bg-gray-700'
                : 'hover:bg-gray-800'
            }`}
          >
            <MessageSquare className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white truncate">{session.title}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(session.updatedAt).toLocaleDateString('ko-KR')}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ChatSidebar;
