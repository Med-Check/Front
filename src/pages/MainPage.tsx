import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, User, ClipboardCheck, LogOut } from 'lucide-react';
import ChatInterface from '../components/ChatInterface';
import ChatSidebar from '../components/ChatSidebar';
import ProfileModal from '../components/ProfileModal';
import ReportModal from '../components/ReportModal';
import { ChatSession, UserProfile } from '../types';

const MainPage: React.FC = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: localStorage.getItem('userEmail') || '사용자',
    age: null,
    gender: null,
    medications: [],
    supplements: [],
    conditions: [],
  });

  // 초기 세션 생성
  useEffect(() => {
    const initialSession: ChatSession = {
      id: Date.now().toString(),
      title: '새로운 대화',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setChatSessions([initialSession]);
    setCurrentSessionId(initialSession.id);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    navigate('/login');
  };

  const handleNewChat = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: '새로운 대화',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setChatSessions([newSession, ...chatSessions]);
    setCurrentSessionId(newSession.id);
  };

  const handleSelectSession = (sessionId: string) => {
    setCurrentSessionId(sessionId);
  };

  const handleUpdateSession = (sessionId: string, messages: any[]) => {
    setChatSessions(prev =>
      prev.map(session => {
        if (session.id === sessionId) {
          const title = messages.length > 0 
            ? messages[0].content.substring(0, 30) + (messages[0].content.length > 30 ? '...' : '')
            : '새로운 대화';
          return {
            ...session,
            messages,
            title,
            updatedAt: new Date(),
          };
        }
        return session;
      })
    );
  };

  const currentSession = chatSessions.find(s => s.id === currentSessionId);

  return (
  <div className="flex h-screen bg-gray-50">
    {/* Sidebar */}
    <ChatSidebar
      isOpen={isSidebarOpen}
      sessions={chatSessions}
      currentSessionId={currentSessionId}
      onSelectSession={handleSelectSession}
      onNewChat={handleNewChat}
    />

    {/* Main Content - 사이드바가 열려있으면 왼쪽 여백 추가 */}
    <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'ml-80' : 'ml-0'}`}>
      {/* ml-80 추가! (사이드바 너비만큼 왼쪽 여백) */}
      
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Menu className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="text-xl font-semibold text-gray-800">약물 상호작용 챗봇</h1>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="약물 점검"
            >
              <ClipboardCheck className="w-6 h-6 text-gray-600" />
            </button>
            <button
              onClick={() => setIsProfileModalOpen(true)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="프로필"
            >
              <User className="w-6 h-6 text-gray-600" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="로그아웃"
            >
              <LogOut className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </header>

        {/* Chat Interface */}
        {currentSession && (
          <ChatInterface
            session={currentSession}
            onUpdateSession={handleUpdateSession}
          />
        )}
      </div>

      {/* Profile Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={userProfile}
        onSave={setUserProfile}
      />

      {/* Report Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        profile={userProfile}
      />
    </div>
  );
};

export default MainPage;
