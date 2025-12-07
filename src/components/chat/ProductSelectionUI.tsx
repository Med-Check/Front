import React from 'react';
import { Check, X } from 'lucide-react';
import { SearchableDropdown } from '../common';

interface ProductCandidate {
  product_name: string;
  ingredients: string[];
}

interface PendingProductSelection {
  query: string;
  candidates: ProductCandidate[];
  selectedIndex: number | null;
  selectedProduct?: string;
}

interface ProductSelectionUIProps {
  pendingProductSelection: PendingProductSelection | null;
  isLoading: boolean;
  onButtonClick: (index: number) => void;
  onDropdownSelect: (productName: string) => void;
  onDropdownConfirm: () => void;
  onCancel: () => void;
}

const ProductSelectionUI: React.FC<ProductSelectionUIProps> = ({
  pendingProductSelection,
  isLoading,
  onButtonClick,
  onDropdownSelect,
  onDropdownConfirm,
  onCancel,
}) => {
  if (!pendingProductSelection || isLoading) return null;

  const useDropdown = pendingProductSelection.candidates.length >= 10;

  return (
    <div className="flex items-start space-x-3">
      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
        AI
      </div>
      <div className="flex-1">
        {useDropdown ? (
          <div className="space-y-3 mt-2">
            <SearchableDropdown
              label="제품"
              candidates={pendingProductSelection.candidates}
              selectedValue={pendingProductSelection.selectedProduct}
              onSelect={onDropdownSelect}
              placeholder="제품명 또는 원료 검색..."
            />
            <div className="flex flex-wrap gap-2">
              {pendingProductSelection.selectedProduct && (
                <button
                  onClick={onDropdownConfirm}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>선택 완료</span>
                </button>
              )}
              <button
                onClick={onCancel}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>취소</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 mt-2">
            {pendingProductSelection.candidates.map((candidate, index) => (
              <button
                key={index}
                onClick={() => onButtonClick(index)}
                className="flex flex-col items-start px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-left"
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

export default ProductSelectionUI;
