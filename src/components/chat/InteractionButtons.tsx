import React from 'react';
import { Check, X, Edit3 } from 'lucide-react';
import { SearchableDropdown } from '../common';
import { PendingInteraction } from '../../hooks/useInteraction';

interface InteractionButtonsProps {
  pendingInteraction: PendingInteraction;
  isLoading: boolean;
  onConfirm: () => void;
  onAnalyzeWithProfile: () => void;
  onAnalyzeInputOnly: () => void;
  onRequestModification: () => void;
  onCancel: () => void;
  onProductSelect: (userInput: string, productName: string) => void;
  onProceedWithSelectedProducts: () => void;
}

const InteractionButtons: React.FC<InteractionButtonsProps> = ({
  pendingInteraction,
  isLoading,
  onConfirm,
  onAnalyzeWithProfile,
  onAnalyzeInputOnly,
  onRequestModification,
  onCancel,
  onProductSelect,
  onProceedWithSelectedProducts,
}) => {
  if (!pendingInteraction || isLoading) return null;

  const hasMultipleMatches = pendingInteraction.multipleMatches &&
    Object.keys(pendingInteraction.multipleMatches).length > 0;

  const allProductsSelected = hasMultipleMatches &&
    Object.keys(pendingInteraction.multipleMatches!).every(
      key => pendingInteraction.selectedProducts?.[key]
    );

  return (
    <div className="flex items-start space-x-3">
      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
        AI
      </div>
      <div className="flex-1">
        {hasMultipleMatches ? (
          <div className="space-y-4 mt-2">
            {Object.entries(pendingInteraction.multipleMatches!).map(([userInput, candidates]) => {
              const useDropdown = candidates.length >= 10;
              return (
                <div key={userInput} className="space-y-2">
                  {useDropdown ? (
                    <SearchableDropdown
                      label={userInput}
                      candidates={candidates}
                      selectedValue={pendingInteraction.selectedProducts?.[userInput]}
                      onSelect={(productName) => onProductSelect(userInput, productName)}
                      placeholder="제품명 또는 원료 검색..."
                    />
                  ) : (
                    <>
                      <div className="text-sm font-medium text-gray-700">"{userInput}" 선택:</div>
                      <div className="flex flex-wrap gap-2">
                        {candidates.map((candidate, idx) => (
                          <button
                            key={idx}
                            onClick={() => onProductSelect(userInput, candidate.product_name)}
                            className={`flex flex-col items-start px-4 py-2 rounded-lg transition-colors text-left ${
                              pendingInteraction.selectedProducts?.[userInput] === candidate.product_name
                                ? 'bg-indigo-700 text-white'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                          >
                            <span className="font-medium">{candidate.product_name}</span>
                            {candidate.ingredients.length > 0 && (
                              <span className="text-xs text-blue-200 mt-1">
                                성분: {candidate.ingredients.slice(0, 2).join(', ')}
                                {candidate.ingredients.length > 2 && ' ...'}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
            {allProductsSelected && (
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
                <button
                  onClick={onProceedWithSelectedProducts}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>선택 완료 - 계속 진행</span>
                </button>
                <button
                  onClick={onCancel}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                  <span>취소</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 mt-2">
            {pendingInteraction.includeProfile === 'neutral' ? (
              <>
                <button
                  onClick={onAnalyzeWithProfile}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>프로필 포함 분석</span>
                </button>
                <button
                  onClick={onAnalyzeInputOnly}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>입력만 분석</span>
                </button>
              </>
            ) : (
              <button
                onClick={onConfirm}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>분석하기</span>
              </button>
            )}
            <button
              onClick={onRequestModification}
              className="flex items-center space-x-2 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>수정하기</span>
            </button>
            <button
              onClick={onCancel}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
              <span>취소</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InteractionButtons;
