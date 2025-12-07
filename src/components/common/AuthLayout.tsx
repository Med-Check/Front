import React from 'react';
import { Pill } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  linkText: string;
  linkHref: string;
  linkDescription: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  linkText,
  linkHref,
  linkDescription,
}) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-center mb-8">
          <Pill className="w-12 h-12 text-indigo-600 mr-2" />
          <h1 className="text-3xl font-bold text-gray-800">MEDCHECK</h1>
        </div>

        <h2 className="text-2xl font-semibold text-gray-700 mb-6 text-center">{title}</h2>

        {children}

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            {linkDescription}{' '}
            <Link to={linkHref} className="text-indigo-600 hover:text-indigo-700 font-medium">
              {linkText}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
