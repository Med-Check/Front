import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, setToken, setRefreshToken, setUserData } from '../services/api';
import { AuthLayout, FormInput, SubmitButton, ErrorMessage } from '../components/common';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('이메일과 비밀번호를 입력해주세요.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await authApi.login({ email, password });

      setToken(response.access_token);
      setRefreshToken(response.refresh_token);
      setUserData(response.user);

      navigate('/main');
    } catch (err: any) {
      setError(err.message || '로그인에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="로그인"
      linkDescription="계정이 없으신가요?"
      linkText="회원가입"
      linkHref="/register"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          id="email"
          label="이메일"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
          disabled={isLoading}
        />

        <FormInput
          id="password"
          label="비밀번호"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          disabled={isLoading}
        />

        <ErrorMessage message={error} />

        <SubmitButton isLoading={isLoading} loadingText="로그인 중...">
          로그인
        </SubmitButton>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
