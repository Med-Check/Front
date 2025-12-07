import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Menu, User, ClipboardCheck, LogOut, LogIn } from 'lucide-react';
import ChatInterface from '../components/ChatInterface';
import ChatSidebar from '../components/ChatSidebar';
import ProfileModal from '../components/ProfileModal';
import ReportModal from '../components/ReportModal';
import { ChatSession, UserProfile, Message } from '../types';
import { getToken, getUserData, removeToken, removeRefreshToken, removeUserData, authApi, chatApi } from '../services/api';
import { useReport } from '../hooks/useReport';

const MainPage: React.FC = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // 분석 보고서 상태 관리
  const {
    report,
    isAnalyzing,
    progress,
    error: reportError,
    triggerAnalysis,
  } = useReport();
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const isLoggedIn = !!getToken();
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const userData = getUserData();
    if (userData) {
      return {
        name: userData.name || '사용자',
        age: userData.age || null,
        gender: userData.gender || null,
        medications: userData.medications || [],
        supplements: userData.supplements || [],
        foods: userData.foods || [],
        conditions: userData.conditions || [],
      };
    }
    return {
      name: '사용자',
      age: null,
      gender: null,
      medications: [],
      supplements: [],
      foods: [],
      conditions: [],
    };
  });

  // 세션 목록 불러오기
  useEffect(() => {
    const loadSessions = async () => {
      if (!isLoggedIn) {
        // 비로그인 시 로컬 세션 생성
        const initialSession: ChatSession = {
          id: Date.now().toString(),
          title: '새로운 대화',
          messages: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        setChatSessions([initialSession]);
        setCurrentSessionId(initialSession.id);
        setIsLoadingSessions(false);
        return;
      }

      try {
        setIsLoadingSessions(true);
        const sessions = await chatApi.getSessions();

        if (sessions.length === 0) {
          // 세션이 없으면 새로 생성
          const newSession = await chatApi.createSession('새로운 대화');
          const chatSession: ChatSession = {
            id: newSession.id.toString(),
            title: newSession.title,
            messages: [],
            createdAt: new Date(newSession.created_at),
            updatedAt: new Date(newSession.updated_at),
          };
          setChatSessions([chatSession]);
          setCurrentSessionId(chatSession.id);
        } else {
          // 세션 목록 변환
          const chatSessions: ChatSession[] = sessions.map(s => ({
            id: s.id.toString(),
            title: s.title,
            messages: [],
            createdAt: new Date(s.created_at),
            updatedAt: new Date(s.updated_at),
          }));
          setChatSessions(chatSessions);
          setCurrentSessionId(chatSessions[0].id);

          // 첫 번째 세션의 메시지 불러오기
          const sessionWithMessages = await chatApi.getSession(sessions[0].id);
          if (sessionWithMessages.messages) {
            const messages: Message[] = sessionWithMessages.messages.map(m => ({
              id: m.id.toString(),
              role: m.role,
              content: m.content,
              timestamp: new Date(m.created_at),
            }));
            setChatSessions(prev => prev.map(s =>
              s.id === sessions[0].id.toString() ? { ...s, messages } : s
            ));
          }
        }
      } catch (error) {
        console.error('세션 불러오기 실패:', error);
        // 실패 시 로컬 세션 생성
        const initialSession: ChatSession = {
          id: Date.now().toString(),
          title: '새로운 대화',
          messages: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        setChatSessions([initialSession]);
        setCurrentSessionId(initialSession.id);
      } finally {
        setIsLoadingSessions(false);
      }
    };

    loadSessions();
  }, [isLoggedIn]);

  const handleLogin = () => {
    navigate('/login');
  };

  const handleLogout = () => {
    removeToken();
    removeRefreshToken();
    removeUserData();
    navigate('/login');
  };

  const handleNewChat = async () => {
    if (isLoggedIn) {
      try {
        const newSession = await chatApi.createSession('새로운 대화');
        const chatSession: ChatSession = {
          id: newSession.id.toString(),
          title: newSession.title,
          messages: [],
          createdAt: new Date(newSession.created_at),
          updatedAt: new Date(newSession.updated_at),
        };
        setChatSessions([chatSession, ...chatSessions]);
        setCurrentSessionId(chatSession.id);
      } catch (error) {
        console.error('새 세션 생성 실패:', error);
      }
    } else {
      const newSession: ChatSession = {
        id: Date.now().toString(),
        title: '새로운 대화',
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setChatSessions([newSession, ...chatSessions]);
      setCurrentSessionId(newSession.id);
    }
  };

  const handleSelectSession = async (sessionId: string) => {
    setCurrentSessionId(sessionId);

    // 로그인 상태면 해당 세션의 메시지 불러오기
    if (isLoggedIn) {
      const session = chatSessions.find(s => s.id === sessionId);
      if (session && session.messages.length === 0) {
        try {
          const sessionWithMessages = await chatApi.getSession(parseInt(sessionId));
          if (sessionWithMessages.messages) {
            const messages: Message[] = sessionWithMessages.messages.map(m => ({
              id: m.id.toString(),
              role: m.role,
              content: m.content,
              timestamp: new Date(m.created_at),
            }));
            setChatSessions(prev => prev.map(s =>
              s.id === sessionId ? { ...s, messages } : s
            ));
          }
        } catch (error) {
          console.error('메시지 불러오기 실패:', error);
        }
      }
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (isLoggedIn) {
      try {
        await chatApi.deleteSession(parseInt(sessionId));
      } catch (error) {
        console.error('세션 삭제 실패:', error);
      }
    }

    const updatedSessions = chatSessions.filter(s => s.id !== sessionId);

    if (updatedSessions.length === 0) {
      // 모든 세션이 삭제되면 새 세션 생성
      handleNewChat();
    } else {
      setChatSessions(updatedSessions);
      if (currentSessionId === sessionId) {
        setCurrentSessionId(updatedSessions[0].id);
      }
    }
  };

  const handleUpdateSession = async (sessionId: string, messages: Message[]) => {
    // 로컬 상태 업데이트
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

    // 로그인 상태면 백엔드에 마지막 메시지들 저장
    if (isLoggedIn && messages.length > 0) {
      const currentSession = chatSessions.find(s => s.id === sessionId);
      const existingMessageCount = currentSession?.messages.length || 0;
      const newMessages = messages.slice(existingMessageCount);

      for (const msg of newMessages) {
        try {
          await chatApi.addMessage(parseInt(sessionId), {
            role: msg.role,
            content: msg.content,
          });
        } catch (error) {
          console.error('메시지 저장 실패:', error);
        }
      }
    }
  };

  const handleSaveProfile = async (profile: UserProfile) => {
    setUserProfile(profile);

    // 로그인 상태면 서버에도 저장
    if (isLoggedIn) {
      try {
        const updatedUser = await authApi.updateProfile({
          name: profile.name,
          age: profile.age,
          gender: profile.gender,
          medications: profile.medications,
          supplements: profile.supplements,
          foods: profile.foods,
          conditions: profile.conditions,
        });
        // 로컬 스토리지 업데이트
        const userData = getUserData();
        if (userData) {
          localStorage.setItem('userData', JSON.stringify({
            ...userData,
            ...updatedUser,
          }));
        }
        toast.success('프로필이 저장되었습니다');
      } catch (error) {
        console.error('프로필 저장 실패:', error);
        toast.error('프로필 저장에 실패했습니다');
      }
    }
  };

  const currentSession = chatSessions.find(s => s.id === currentSessionId);

  if (isLoadingSessions) {
    return (
      <div className="flex h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">대화 목록 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
  <div className="flex h-screen bg-gray-50">
    {/* Sidebar */}
    <ChatSidebar
      isOpen={isSidebarOpen}
      sessions={chatSessions}
      currentSessionId={currentSessionId}
      onSelectSession={handleSelectSession}
      onNewChat={handleNewChat}
      onDeleteSession={handleDeleteSession}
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
            <h1 className="text-xl font-semibold text-gray-800">MEDCHECK</h1>
          </div>

          <div className="flex items-center space-x-2">
            {isLoggedIn ? (
              <>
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
              </>
            ) : (
              <button
                onClick={handleLogin}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <LogIn className="w-5 h-5" />
                <span>로그인</span>
              </button>
            )}
          </div>
        </header>

        {/* Chat Interface */}
        {currentSession && (
          <ChatInterface
            session={currentSession}
            onUpdateSession={handleUpdateSession}
            userProfile={userProfile}
          />
        )}
      </div>

      {/* Profile Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={userProfile}
        onSave={handleSaveProfile}
        onTriggerAnalysis={triggerAnalysis}
      />

      {/* Report Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        profile={userProfile}
        report={report}
        isAnalyzing={isAnalyzing}
        progress={progress}
        error={reportError}
        onTriggerAnalysis={triggerAnalysis}
      />
    </div>
  );
};

export default MainPage;
