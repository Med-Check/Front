interface SubmitButtonProps {
  text: string;
  isLoading?: boolean;
}

const SubmitButton = ({ text, isLoading }: SubmitButtonProps) => {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="w-full py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? '처리 중...' : text}
    </button>
  );
};

export default SubmitButton;
