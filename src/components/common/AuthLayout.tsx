import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  title: string;
  children: React.ReactNode;
  linkText: string;
  linkTo: string;
  linkDescription: string;
}

const AuthLayout = ({ title, children, linkText, linkTo, linkDescription }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">💊 MedCheck</h1>
            <p className="text-gray-500 mt-2">약물 상호작용 분석 서비스</p>
          </div>
          <h2 className="text-xl font-semibold text-center mb-6">{title}</h2>
          {children}
          <p className="mt-6 text-center text-gray-600">
            {linkDescription}{' '}
            <Link to={linkTo} className="text-blue-500 hover:underline">
              {linkText}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
