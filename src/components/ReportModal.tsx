import { useState, useEffect } from 'react';
import { X, Loader2, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { reportApi } from '../services/api';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AnalysisProgress {
  step: number;
  message: string;
  status: 'pending' | 'in_progress' | 'completed';
}

const ANALYSIS_STEPS = [
  '프로필 정보 확인',
  '약물 데이터베이스 조회',
  '상호작용 분석',
  '개인화 분석',
  '보고서 생성',
];

const ReportModal = ({ isOpen, onClose }: ReportModalProps) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState<AnalysisProgress[]>([]);
  const [report, setReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      startAnalysis();
    }
  }, [isOpen]);

  const startAnalysis = async () => {
    setIsAnalyzing(true);
    setError(null);
    setReport(null);
    setProgress(ANALYSIS_STEPS.map((message, i) => ({
      step: i + 1,
      message,
      status: 'pending',
    })));

    try {
      const cancel = reportApi.streamAnalysis({
        onProgress: (step, message) => {
          setProgress((prev) =>
            prev.map((p) =>
              p.step === step ? { ...p, status: 'in_progress' } : p
            )
          );
        },
        onComplete: (data) => {
          setReport(data.markdown || data.report);
          setIsAnalyzing(false);
          setProgress((prev) =>
            prev.map((p) => ({ ...p, status: 'completed' }))
          );
        },
        onError: (err) => {
          setError(err);
          setIsAnalyzing(false);
        },
      });
    } catch (err: any) {
      setError(err.message);
      setIsAnalyzing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold">💊 약물 점검 보고서</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {isAnalyzing && (
            <div className="space-y-3 mb-6">
              {progress.map((step) => (
                <div key={step.step} className="flex items-center gap-3">
                  {step.status === 'in_progress' ? (
                    <Loader2 size={16} className="animate-spin text-blue-500" />
                  ) : step.status === 'completed' ? (
                    <span className="text-green-500">✓</span>
                  ) : (
                    <span className="text-gray-300">○</span>
                  )}
                  <span className={step.status === 'in_progress' ? 'text-blue-600' : ''}>
                    {step.message}
                  </span>
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="text-center py-8">
              <p className="text-red-500 mb-4">{error}</p>
              <button
                onClick={startAnalysis}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 mx-auto"
              >
                <RefreshCw size={16} />
                다시 시도
              </button>
            </div>
          )}

          {report && (
            <div className="markdown-content prose prose-sm max-w-none">
              <ReactMarkdown>{report}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportModal;
