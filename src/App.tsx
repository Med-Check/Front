import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MainPage from './pages/MainPage';
import { getToken } from './services/api';

// 로그인 필요한 페이지를 보호하는 컴포넌트
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = getToken();

  if (!token) {
    // 로그인되지 않았으면 로그인 페이지로 리다이렉트
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// 이미 로그인된 사용자가 로그인/회원가입 페이지 접근 시 메인으로 리다이렉트
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = getToken();

  if (token) {
    // 이미 로그인되어 있으면 메인 페이지로 리다이렉트
    return <Navigate to="/main" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <Routes>
        {/* 기본 경로 - 로그인 상태에 따라 분기 */}
        <Route path="/" element={
          getToken() ? <Navigate to="/main" replace /> : <Navigate to="/login" replace />
        } />

        {/* Public Routes - 비로그인 상태에서만 접근 가능 */}
        <Route path="/login" element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        } />
        <Route path="/register" element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        } />

        {/* Protected Routes - 로그인 필요 */}
        <Route path="/main" element={
          <ProtectedRoute>
            <MainPage />
          </ProtectedRoute>
        } />

        {/* Default Redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
