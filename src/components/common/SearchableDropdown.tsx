import React, { useState, useRef } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { useClickOutside } from '../../hooks';

interface Candidate {
  product_name: string;
  ingredients: string[];
}

interface SearchableDropdownProps {
  label: string;
  candidates: Candidate[];
  selectedValue: string | undefined;
  onSelect: (productName: string) => void;
  placeholder?: string;
}

const SearchableDropdown: React.FC<SearchableDropdownProps> = ({
  label,
  candidates,
  selectedValue,
  onSelect,
  placeholder = "검색어를 입력하세요..."
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useClickOutside(dropdownRef, () => setIsOpen(false));

  // 검색어로 필터링
  const filteredCandidates = candidates.filter(candidate =>
    candidate.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    candidate.ingredients.some(ing => ing.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleSelect = (productName: string) => {
    onSelect(productName);
    setSearchTerm('');
    setIsOpen(false);
  };

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="text-sm font-medium text-gray-700 mb-1">"{label}" 선택:</div>

      {/* 선택 버튼 */}
      <button
        type="button"
        onClick={handleToggle}
        className={`w-full flex items-center justify-between px-4 py-2 rounded-lg border transition-colors text-left ${
          selectedValue
            ? 'bg-indigo-100 border-indigo-500 text-indigo-800'
            : 'bg-white border-gray-300 hover:border-gray-400'
        }`}
      >
        <span className={selectedValue ? 'font-medium' : 'text-gray-500'}>
          {selectedValue || `${candidates.length}개 제품 중 선택...`}
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* 드롭다운 패널 */}
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-hidden">
          {/* 검색 입력 */}
          <div className="p-2 border-b sticky top-0 bg-white">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={placeholder}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {filteredCandidates.length}개 결과
            </div>
          </div>

          {/* 후보 목록 */}
          <div className="overflow-y-auto max-h-56">
            {filteredCandidates.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500 text-center">
                검색 결과가 없습니다
              </div>
            ) : (
              filteredCandidates.map((candidate, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelect(candidate.product_name)}
                  className={`w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors border-b last:border-b-0 ${
                    selectedValue === candidate.product_name ? 'bg-indigo-50' : ''
                  }`}
                >
                  <div className="font-medium text-gray-800 text-sm">
                    {candidate.product_name}
                  </div>
                  {candidate.ingredients.length > 0 && (
                    <div className="text-xs text-gray-500 mt-0.5">
                      원료: {candidate.ingredients.slice(0, 3).join(', ')}
                      {candidate.ingredients.length > 3 && ' ...'}
                    </div>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchableDropdown;
