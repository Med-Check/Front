import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/common/AuthLayout';
import FormInput from '../components/common/FormInput';
import SubmitButton from '../components/common/SubmitButton';
import ErrorMessage from '../components/common/ErrorMessage';
import { authApi, setToken, setRefreshToken } from '../services/api';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }

    if (password.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await authApi.register({ name, email, password });
      setToken(response.access_token);
      if (response.refresh_token) {
        setRefreshToken(response.refresh_token);
      }
      navigate('/main');
    } catch (err: any) {
      setError(err.message || '회원가입에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="회원가입"
      linkText="로그인"
      linkTo="/login"
      linkDescription="이미 계정이 있으신가요?"
    >
      <form onSubmit={handleSubmit}>
        <ErrorMessage message={error} />
        <FormInput
          label="이름"
          type="text"
          value={name}
          onChange={setName}
          required
        />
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
        <FormInput
          label="비밀번호 확인"
          type="password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          required
        />
        <SubmitButton text="회원가입" isLoading={isLoading} />
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
