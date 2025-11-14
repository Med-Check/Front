import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/common/AuthLayout';
import FormInput from '../components/common/FormInput';
import SubmitButton from '../components/common/SubmitButton';
import ErrorMessage from '../components/common/ErrorMessage';
import { authApi, setToken, setRefreshToken } from '../services/api';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await authApi.login({ email, password });
      setToken(response.access_token);
      if (response.refresh_token) {
        setRefreshToken(response.refresh_token);
      }
      navigate('/main');
    } catch (err: any) {
      setError(err.message || '로그인에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="로그인"
      linkText="회원가입"
      linkTo="/register"
      linkDescription="계정이 없으신가요?"
    >
      <form onSubmit={handleSubmit}>
        <ErrorMessage message={error} />
        <FormInput
          label="이메일"
          type="email"
          value={email}
          onChange={setEmail}
          required
        />
        <FormInput
          label="비밀번호"
          type="password"
          value={password}
          onChange={setPassword}
          required
        />
        <SubmitButton text="로그인" isLoading={isLoading} />
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
