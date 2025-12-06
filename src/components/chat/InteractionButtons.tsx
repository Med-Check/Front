import { User, FileText, X } from 'lucide-react';

interface InteractionButtonsProps {
  hasProfileData: boolean;
  onAnalyzeWithProfile: () => void;
  onAnalyzeInputOnly: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const InteractionButtons = ({
  hasProfileData,
  onAnalyzeWithProfile,
  onAnalyzeInputOnly,
  onCancel,
  isLoading,
}: InteractionButtonsProps) => {
  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {hasProfileData && (
        <button
          onClick={onAnalyzeWithProfile}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
        >
          <User size={16} />
          프로필 포함 분석
        </button>
      )}
      <button
        onClick={onAnalyzeInputOnly}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
      >
        <FileText size={16} />
        입력만 분석
      </button>
      <button
        onClick={onCancel}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50"
      >
        <X size={16} />
        취소
      </button>
    </div>
  );
};

export default InteractionButtons;
