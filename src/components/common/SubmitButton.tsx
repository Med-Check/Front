import React from 'react';

interface SubmitButtonProps {
  isLoading: boolean;
  loadingText: string;
  children: React.ReactNode;
}

const SubmitButton: React.FC<SubmitButtonProps> = ({ isLoading, loadingText, children }) => {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:bg-indigo-400 disabled:cursor-not-allowed"
    >
      {isLoading ? loadingText : children}
    </button>
  );
};

export default SubmitButton;
