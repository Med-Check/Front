import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { UserProfile } from '../types';
import { searchApi, AutocompleteResult } from '../services/api';
import { ItemInputSection } from './common';
import { useClickOutside } from '../hooks';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSave: (profile: UserProfile) => Promise<void>;
  onTriggerAnalysis?: () => void;
}

// 자동완성 입력 컴포넌트
interface AutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (value: string) => void;
  placeholder: string;
  searchType: 'medications' | 'supplements';
}

const AutocompleteInput: React.FC<AutocompleteInputProps> = ({
  value,
  onChange,
  onSelect,
  placeholder,
  searchType,
}) => {
  const [suggestions, setSuggestions] = useState<AutocompleteResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.length < 1) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const api = searchType === 'medications'
          ? searchApi.autocompleteMedications
          : searchApi.autocompleteSupplements;
        const result = await api(value);
        setSuggestions(result.results);
        setShowSuggestions(result.results.length > 0);
      } catch (error) {
        console.error('자동완성 검색 실패:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [value, searchType]);

  useClickOutside(suggestionsRef, () => setShowSuggestions(false), [inputRef]);

  const handleSelectSuggestion = (suggestion: AutocompleteResult) => {
    onSelect(suggestion.name);
    onChange('');
    setShowSuggestions(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && value.trim()) {
      e.preventDefault();
      onSelect(value.trim());
      onChange('');
      setShowSuggestions(false);
    }
  };

  return (
    <div className="relative flex-1">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyPress={handleKeyPress}
        onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        placeholder={placeholder}
      />

      {isLoading && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={`${suggestion.id}-${index}`}
              type="button"
              onClick={() => handleSelectSuggestion(suggestion)}
              className="w-full px-4 py-2 text-left hover:bg-indigo-50 focus:bg-indigo-50 focus:outline-none transition-colors border-b border-gray-100 last:border-b-0"
            >
              <div className="font-medium text-gray-800">{suggestion.name}</div>
              {suggestion.ingredient && (
                <div className="text-sm text-gray-500">성분: {suggestion.ingredient}</div>
              )}
              {suggestion.name_en && (
                <div className="text-sm text-gray-500">{suggestion.name_en}</div>
              )}
              {suggestion.manufacturer && (
                <div className="text-sm text-gray-400">{suggestion.manufacturer}</div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSave,
  onTriggerAnalysis,
}) => {
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [newMedication, setNewMedication] = useState('');
  const [newSupplement, setNewSupplement] = useState('');
  const [newFood, setNewFood] = useState('');
  const [newCondition, setNewCondition] = useState('');

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  if (!isOpen) return null;

  const handleSave = async () => {
    await onSave(formData);
    if (onTriggerAnalysis && (formData.medications.length > 0 || formData.supplements.length > 0)) {
      onTriggerAnalysis();
    }
    onClose();
  };

  const addItem = (type: 'medications' | 'supplements' | 'foods' | 'conditions', value: string) => {
    if (!value.trim() || formData[type].includes(value.trim())) return;
    setFormData({ ...formData, [type]: [...formData[type], value.trim()] });
  };

  const removeItem = (type: 'medications' | 'supplements' | 'foods' | 'conditions', index: number) => {
    setFormData({ ...formData, [type]: formData[type].filter((_, i) => i !== index) });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-semibold text-gray-800">프로필 편집</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">나이</label>
                <input
                  type="number"
                  value={formData.age || ''}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value ? parseInt(e.target.value) : null })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="나이를 입력하세요"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">성별</label>
                <select
                  value={formData.gender || ''}
                  onChange={(e) => setFormData({ ...formData, gender: (e.target.value as 'male' | 'female' | 'other') || null })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">선택하세요</option>
                  <option value="male">남성</option>
                  <option value="female">여성</option>
                  <option value="other">기타</option>
                </select>
              </div>
            </div>

            {/* Medications */}
            <ItemInputSection
              label="복용 중인 약품"
              items={formData.medications}
              onRemove={(index) => removeItem('medications', index)}
              onAdd={() => { addItem('medications', newMedication); setNewMedication(''); }}
              inputElement={
                <AutocompleteInput
                  value={newMedication}
                  onChange={setNewMedication}
                  onSelect={(value) => addItem('medications', value)}
                  placeholder="약품명을 입력하세요"
                  searchType="medications"
                />
              }
            />

            {/* Supplements */}
            <ItemInputSection
              label="복용 중인 영양제"
              items={formData.supplements}
              onRemove={(index) => removeItem('supplements', index)}
              onAdd={() => { addItem('supplements', newSupplement); setNewSupplement(''); }}
              inputElement={
                <AutocompleteInput
                  value={newSupplement}
                  onChange={setNewSupplement}
                  onSelect={(value) => addItem('supplements', value)}
                  placeholder="영양제명을 입력하세요"
                  searchType="supplements"
                />
              }
            />

            {/* Foods */}
            <ItemInputSection
              label="자주 먹는 음식"
              items={formData.foods}
              onRemove={(index) => removeItem('foods', index)}
              onAdd={() => { addItem('foods', newFood); setNewFood(''); }}
              inputElement={
                <input
                  type="text"
                  value={newFood}
                  onChange={(e) => setNewFood(e.target.value)}
                  onKeyPress={(e) => { if (e.key === 'Enter') { addItem('foods', newFood); setNewFood(''); } }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="음식명을 입력하세요 (예: 자몽, 우유, 녹차)"
                />
              }
            />

            {/* Conditions */}
            <ItemInputSection
              label="앓고 있는 질환"
              items={formData.conditions}
              onRemove={(index) => removeItem('conditions', index)}
              onAdd={() => { addItem('conditions', newCondition); setNewCondition(''); }}
              inputElement={
                <input
                  type="text"
                  value={newCondition}
                  onChange={(e) => setNewCondition(e.target.value)}
                  onKeyPress={(e) => { if (e.key === 'Enter') { addItem('conditions', newCondition); setNewCondition(''); } }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="질환명을 입력하세요"
                />
              }
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-white rounded-b-xl">
          <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            취소
          </button>
          <button onClick={handleSave} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
            저장
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
