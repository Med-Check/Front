import { useState } from 'react';

const MainPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* 사이드바 */}
      {isSidebarOpen && (
        <div className="w-64 bg-white border-r">
          <div className="p-4 border-b">
            <h2 className="font-bold">대화 목록</h2>
          </div>
          <div className="p-2">
            <button className="w-full p-2 text-left hover:bg-gray-100 rounded">
              + 새 대화
            </button>
          </div>
        </div>
      )}

      {/* 메인 컨텐츠 */}
      <div className="flex-1 flex flex-col">
        <header className="h-14 bg-white border-b flex items-center justify-between px-4">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            ☰
          </button>
          <h1 className="font-bold">MedCheck</h1>
          <button>프로필</button>
        </header>

        <main className="flex-1 p-4">
          <div className="text-center text-gray-500">
            대화를 시작하세요
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainPage;
