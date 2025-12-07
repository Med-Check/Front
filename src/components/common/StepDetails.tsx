import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Sparkles, Database, FileSearch, AlertCircle, Users } from 'lucide-react';
import { AnalysisStepDetail } from '../../types';

interface StepDetailsProps {
  step: AnalysisStepDetail;
  className?: string;
}

// 단계별 스타일 설정
const getStepStyle = (stepNum: number) => {
  switch (stepNum) {
    case 1: return { icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' };
    case 2: return { icon: Database, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' };
    case 3: return { icon: FileSearch, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' };
    case 4: return { icon: AlertCircle, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' };
    default: return { icon: Sparkles, color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200' };
  }
};

// Step 1: 프로필 확인 렌더링
const renderStep1Details = (details: NonNullable<AnalysisStepDetail['details']>) => (
  <div className="space-y-2 text-xs">
    {details.profile_drugs && details.profile_drugs.length > 0 && (
      <div><span className="font-medium text-gray-600">프로필 약물:</span> {details.profile_drugs.join(', ')}</div>
    )}
    {details.profile_supplements && details.profile_supplements.length > 0 && (
      <div><span className="font-medium text-gray-600">프로필 영양제:</span> {details.profile_supplements.join(', ')}</div>
    )}
    {details.input_drugs && details.input_drugs.length > 0 && (
      <div><span className="font-medium text-gray-600">입력 약물:</span> {details.input_drugs.join(', ')}</div>
    )}
    {details.input_supplements && details.input_supplements.length > 0 && (
      <div><span className="font-medium text-gray-600">입력 영양제:</span> {details.input_supplements.join(', ')}</div>
    )}
    {details.input_foods && details.input_foods.length > 0 && (
      <div><span className="font-medium text-gray-600">입력 음식:</span> {details.input_foods.join(', ')}</div>
    )}
    {details.merged_drugs && details.merged_drugs.length > 0 && (
      <div className="pt-1 border-t border-gray-200">
        <span className="font-medium text-blue-600">분석 대상 약물:</span> {details.merged_drugs.join(', ')}
      </div>
    )}
    {details.merged_supplements && details.merged_supplements.length > 0 && (
      <div><span className="font-medium text-blue-600">분석 대상 영양제:</span> {details.merged_supplements.join(', ')}</div>
    )}
  </div>
);

// Step 2: 약물/영양제 매핑 렌더링
const renderStep2Details = (details: NonNullable<AnalysisStepDetail['details']>) => (
  <div className="space-y-2 text-xs">
    {details.drug_mappings && Object.keys(details.drug_mappings).length > 0 && (
      <div>
        <div className="font-medium text-gray-600 mb-1">약물 매핑:</div>
        {Object.entries(details.drug_mappings).map(([name, info]) => (
          <div key={name} className="ml-2 text-gray-700">
            • {name} → <span className="text-purple-600">{info.product_name}</span>
            {info.drugbank_ids.length > 0 && (
              <span className="text-gray-500 text-xs ml-1">({info.drugbank_ids.join(', ')})</span>
            )}
          </div>
        ))}
      </div>
    )}
    {details.supplement_mappings && Object.keys(details.supplement_mappings).length > 0 && (
      <div>
        <div className="font-medium text-gray-600 mb-1">영양제 매핑:</div>
        {Object.entries(details.supplement_mappings).map(([name, info]) => (
          <div key={name} className="ml-2 text-gray-700">
            • {name} → <span className="text-purple-600">{info.product_name}</span>
            {info.drugbank_ids.length > 0 && (
              <span className="text-gray-500 text-xs ml-1">({info.drugbank_ids.join(', ')})</span>
            )}
          </div>
        ))}
      </div>
    )}
    {details.total_drugbank_ids !== undefined && (
      <div className="pt-1 border-t border-gray-200">
        <span className="font-medium text-purple-600">총 DrugBank ID:</span> {details.total_drugbank_ids}개
      </div>
    )}
    {details.unmapped_ingredients && details.unmapped_ingredients.length > 0 && (
      <div className="text-orange-600">
        <span className="font-medium">매핑 실패:</span> {details.unmapped_ingredients.join(', ')}
      </div>
    )}
  </div>
);

// Step 3: DrugBank 조회 렌더링
const renderStep3Details = (details: NonNullable<AnalysisStepDetail['details']>) => (
  <div className="space-y-2 text-xs">
    {details.found_drugs_count !== undefined && (
      <div><span className="font-medium text-gray-600">찾은 약물 수:</span> <span className="text-green-600 font-medium">{details.found_drugs_count}개</span></div>
    )}
    {details.found_drugs && details.found_drugs.length > 0 && (
      <div>
        <div className="font-medium text-gray-600 mb-1">찾은 약물:</div>
        <div className="ml-2 flex flex-wrap gap-1">
          {details.found_drugs.map((drug, idx) => (
            <span key={idx} className="inline-block px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
              {drug.name}
            </span>
          ))}
        </div>
      </div>
    )}
    <div className="pt-1 border-t border-gray-200 space-y-1">
      {details.drugbank_interactions_count !== undefined && (
        <div><span className="font-medium text-gray-600">약물 상호작용:</span> {details.drugbank_interactions_count}건</div>
      )}
      {details.categories_count !== undefined && details.categories_count > 0 && (
        <div><span className="font-medium text-gray-600">약물 분류:</span> {details.categories_count}건</div>
      )}
      {details.food_interactions_count !== undefined && details.food_interactions_count > 0 && (
        <div><span className="font-medium text-gray-600">음식 상호작용:</span> {details.food_interactions_count}건</div>
      )}
      {details.contraindications_count !== undefined && details.contraindications_count > 0 && (
        <div><span className="font-medium text-gray-600">금기사항:</span> {details.contraindications_count}건</div>
      )}
      {details.populations_count !== undefined && details.populations_count > 0 && (
        <div><span className="font-medium text-gray-600">특수집단 주의:</span> {details.populations_count}건</div>
      )}
    </div>
  </div>
);

// Step 4: FAERS 분석 렌더링
const renderStep4Details = (details: NonNullable<AnalysisStepDetail['details']>) => (
  <div className="space-y-2 text-xs">
    {details.faers_reports_count !== undefined && (
      <div><span className="font-medium text-gray-600">FAERS 보고서:</span> <span className="text-orange-600 font-medium">{details.faers_reports_count}건</span></div>
    )}
    {details.serious_reports_count !== undefined && details.serious_reports_count > 0 && (
      <div className="text-red-600"><span className="font-medium">심각한 부작용 보고:</span> {details.serious_reports_count}건</div>
    )}
    {details.drugbank_interactions_count !== undefined && (
      <div><span className="font-medium text-gray-600">DrugBank 상호작용:</span> {details.drugbank_interactions_count}건</div>
    )}
    {details.found_supplements_count !== undefined && details.found_supplements_count > 0 && (
      <div><span className="font-medium text-gray-600">찾은 영양제:</span> {details.found_supplements_count}개</div>
    )}
  </div>
);

// 상세 정보 렌더링
const renderDetails = (step: AnalysisStepDetail) => {
  const details = step.details;
  if (!details) return null;

  switch (step.step) {
    case 1: return renderStep1Details(details);
    case 2: return renderStep2Details(details);
    case 3: return renderStep3Details(details);
    case 4: return renderStep4Details(details);
    default: return null;
  }
};

const StepDetails: React.FC<StepDetailsProps> = ({ step, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const details = step.details;

  if (!details) return null;

  const style = getStepStyle(step.step);
  const Icon = style.icon;
  const content = renderDetails(step);

  if (!content) return null;

  return (
    <div className={`mt-1 ${style.bg} ${style.border} border rounded-md overflow-hidden ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-2 py-1 text-xs ${style.color} hover:bg-opacity-80`}
      >
        <div className="flex items-center space-x-1">
          <Icon className="w-3 h-3" />
          <span>상세 정보</span>
        </div>
        {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
      </button>
      {isOpen && (
        <div className="px-3 py-2 bg-white bg-opacity-50">
          {content}
        </div>
      )}
    </div>
  );
};

// LiveStepDetails - 실시간 분석 시 사용 (ml-5 추가)
export const LiveStepDetails: React.FC<StepDetailsProps> = ({ step, className = '' }) => {
  return <StepDetails step={step} className={`ml-5 ${className}`} />;
};

export default StepDetails;
