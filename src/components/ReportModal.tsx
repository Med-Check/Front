import React from 'react';
import { X, AlertCircle, Pill, Stethoscope, Loader2, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../types';
import { ReportDetailResponse, ReportProgressEvent } from '../services/api';
import ReactMarkdown from 'react-markdown';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  // 분석 상태 관련
  report: ReportDetailResponse | null;
  isAnalyzing: boolean;
  progress: ReportProgressEvent | null;
  error: string | null;
  onTriggerAnalysis: () => void;
}

const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  profile,
  report,
  isAnalyzing,
  progress,
  error,
  onTriggerAnalysis,
}) => {
  if (!isOpen) return null;

  const hasData = profile.medications.length > 0 ||
                  profile.supplements.length > 0 ||
                  profile.conditions.length > 0;

  // 분석 진행 중 화면 (SSE 진행상황 표시)
  const renderProcessing = () => (
    <div className="py-8">
      <div className="text-center mb-8">
        <Loader2 className="w-12 h-12 text-indigo-600 mx-auto mb-4 animate-spin" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          분석 중입니다
        </h3>
      </div>

      {/* 진행 단계 표시 */}
      <div className="max-w-md mx-auto space-y-3">
        {[1, 2, 3, 4, 5].map((step) => {
          const stepMessages: Record<number, string> = {
            1: '프로필 정보 확인',
            2: '약물/영양제 정보 매핑',
            3: '상호작용 데이터 조회',
            4: 'AI 보고서 생성',
            5: '분석 완료',
          };

          const currentStep = progress?.step || 0;
          const isCompleted = currentStep > step || (currentStep === step && progress?.status === 'completed');
          const isInProgress = currentStep === step && progress?.status === 'in_progress';

          return (
            <div
              key={step}
              className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${
                isCompleted
                  ? 'bg-green-50 text-green-700'
                  : isInProgress
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'bg-gray-50 text-gray-400'
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              ) : isInProgress ? (
                <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
              )}
              <span className={isCompleted || isInProgress ? 'font-medium' : ''}>
                {stepMessages[step]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );

  // 에러 화면
  const renderError = () => (
    <div className="text-center py-12">
      <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-gray-700 mb-2">
        분석 중 오류가 발생했습니다
      </h3>
      <p className="text-gray-500 mb-4">{error}</p>
      <button
        onClick={onTriggerAnalysis}
        className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
      >
        <RefreshCw className="w-4 h-4 mr-2" />
        다시 분석하기
      </button>
    </div>
  );

  // 데이터 없음 화면
  const renderNoData = () => (
    <div className="text-center py-12">
      <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-gray-700 mb-2">
        점검할 데이터가 없습니다
      </h3>
      <p className="text-gray-500">
        프로필에서 복용 중인 약품, 영양제, 질환 정보를 입력해주세요.
      </p>
    </div>
  );

  // 분석 결과 없음 - 분석 시작 유도
  const renderNoReport = () => (
    <div className="space-y-6">
      {/* 입력된 정보 요약 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">
          입력된 정보
        </h3>
        <p className="text-blue-700">
          {profile.medications.length}개의 약품, {profile.supplements.length}개의 영양제가 등록되어 있습니다.
        </p>
      </div>

      {/* 약품 목록 */}
      {profile.medications.length > 0 && (
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <Pill className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-semibold text-gray-800">
              복용 중인 약품 ({profile.medications.length}개)
            </h3>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <ul className="space-y-2">
              {profile.medications.map((med, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                  <span className="text-gray-700">{med}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 영양제 목록 */}
      {profile.supplements.length > 0 && (
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <Pill className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-800">
              복용 중인 영양제 ({profile.supplements.length}개)
            </h3>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <ul className="space-y-2">
              {profile.supplements.map((sup, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  <span className="text-gray-700">{sup}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 질환 목록 */}
      {profile.conditions.length > 0 && (
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <Stethoscope className="w-5 h-5 text-red-600" />
            <h3 className="text-lg font-semibold text-gray-800">
              앓고 있는 질환 ({profile.conditions.length}개)
            </h3>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <ul className="space-y-2">
              {profile.conditions.map((cond, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                  <span className="text-gray-700">{cond}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 분석 시작 버튼 */}
      <div className="text-center pt-4">
        <button
          onClick={onTriggerAnalysis}
          className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-lg"
        >
          <RefreshCw className="w-5 h-5 mr-2" />
          상호작용 분석 시작
        </button>
      </div>
    </div>
  );

  // 분석 완료 결과 화면
  const renderReport = () => {
    if (!report) return null;

    return (
      <div className="space-y-6">
        {/* 분석 요약 */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-green-900">분석 완료</h3>
              <p className="text-sm text-green-700">
                {report.completed_at && new Date(report.completed_at).toLocaleString('ko-KR')}에 분석됨
              </p>
            </div>
            <button
              onClick={onTriggerAnalysis}
              className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              재분석
            </button>
          </div>
        </div>

        {/* 분석된 입력 데이터 요약 */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-semibold text-gray-800 mb-2">분석 대상</h4>
          <div className="flex flex-wrap gap-2">
            {report.input_medications?.map((med, i) => (
              <span key={`med-${i}`} className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm">
                {med}
              </span>
            ))}
            {report.input_supplements?.map((sup, i) => (
              <span key={`sup-${i}`} className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                {sup}
              </span>
            ))}
          </div>
        </div>

        {/* 마크다운 보고서 */}
        {report.report_markdown && (
          <div className="prose prose-sm max-w-none">
            <ReactMarkdown>
              {report.report_markdown}
            </ReactMarkdown>
          </div>
        )}
      </div>
    );
  };

  // 컨텐츠 렌더링 로직
  const renderContent = () => {
    // 1. 데이터가 없는 경우
    if (!hasData) {
      return renderNoData();
    }

    // 2. 분석 중인 경우
    if (isAnalyzing) {
      return renderProcessing();
    }

    // 3. 에러가 있는 경우
    if (error) {
      return renderError();
    }

    // 4. 완료된 보고서가 있는 경우
    if (report && report.status === 'completed') {
      return renderReport();
    }

    // 5. 보고서가 없는 경우 - 분석 시작 유도
    return renderNoReport();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Header - 고정 */}
        <div className="flex-shrink-0 flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-t-xl">
          <h2 className="text-2xl font-semibold text-white">약물 상호작용 점검 레포트</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Content - 스크롤 가능 */}
        <div className="flex-1 p-6 overflow-y-auto">
          {renderContent()}
        </div>

        {/* Footer - 고정 */}
        <div className="flex-shrink-0 flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-white rounded-b-xl">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;
