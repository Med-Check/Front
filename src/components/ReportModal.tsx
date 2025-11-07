import React from 'react';
import { X, AlertCircle, Pill, Stethoscope } from 'lucide-react';
import { UserProfile } from '../types';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
}

const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose, profile }) => {
  if (!isOpen) return null;

  const hasData = profile.medications.length > 0 || 
                  profile.supplements.length > 0 || 
                  profile.conditions.length > 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-purple-600">
          <h2 className="text-2xl font-semibold text-white">약물 상호작용 점검 레포트</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {!hasData ? (
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                점검할 데이터가 없습니다
              </h3>
              <p className="text-gray-500">
                프로필에서 복용 중인 약품, 영양제, 질환 정보를 입력해주세요.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">
                  점검 요약
                </h3>
                <p className="text-blue-700">
                  현재 입력된 정보를 바탕으로 약물 상호작용 점검이 준비되었습니다.
                  백엔드 API 연동 시 상세한 분석 결과가 표시됩니다.
                </p>
              </div>

              {/* Medications */}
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

              {/* Supplements */}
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

              {/* Conditions */}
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

              {/* Placeholder for future analysis */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-yellow-900 mb-2">
                  상세 분석 (준비 중)
                </h3>
                <p className="text-yellow-700 mb-4">
                  백엔드 API 연동 후 다음 기능이 제공됩니다:
                </p>
                <ul className="space-y-2 text-yellow-700">
                  <li className="flex items-start space-x-2">
                    <span>•</span>
                    <span>약물 간 상호작용 분석</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span>•</span>
                    <span>영양제와 약물 간 충돌 검사</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span>•</span>
                    <span>질환별 복용 주의사항</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span>•</span>
                    <span>개인화된 복용 권장사항</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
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
