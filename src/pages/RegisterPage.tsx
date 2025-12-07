import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, setToken, setRefreshToken, setUserData } from '../services/api';
import { AuthLayout, FormInput, SubmitButton, ErrorMessage } from '../components/common';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }

    if (formData.password.length < 6) {
      setError('비밀번호는 최소 6자 이상이어야 합니다.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await authApi.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      setToken(response.access_token);
      setRefreshToken(response.refresh_token);
      setUserData(response.user);

      navigate('/main');
    } catch (err: any) {
      setError(err.message || '회원가입에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="회원가입"
      linkDescription="이미 계정이 있으신가요?"
      linkText="로그인"
      linkHref="/login"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          id="name"
          name="name"
          label="이름"
          type="text"
          value={formData.name}
          onChange={handleChange}
          placeholder="홍길동"
          required
          disabled={isLoading}
        />

        <FormInput
          id="email"
          name="email"
          label="이메일"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="your@email.com"
          required
          disabled={isLoading}
        />

        <FormInput
          id="password"
          name="password"
          label="비밀번호"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="••••••••"
          required
          disabled={isLoading}
        />

        <FormInput
          id="confirmPassword"
          name="confirmPassword"
          label="비밀번호 확인"
          type="password"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="••••••••"
          required
          disabled={isLoading}
        />

        <ErrorMessage message={error} />

        <SubmitButton isLoading={isLoading} loadingText="가입 중...">
          회원가입
        </SubmitButton>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
