import React, { ReactNode } from 'react';
import { Plus } from 'lucide-react';
import ItemList from './ItemList';

interface ItemInputSectionProps {
  label: string;
  items: string[];
  onRemove: (index: number) => void;
  onAdd: () => void;
  inputElement: ReactNode;
}

const ItemInputSection: React.FC<ItemInputSectionProps> = ({
  label,
  items,
  onRemove,
  onAdd,
  inputElement,
}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div className="flex space-x-2 mb-2">
        {inputElement}
        <button
          type="button"
          onClick={onAdd}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
      <ItemList items={items} onRemove={onRemove} />
    </div>
  );
};

export default ItemInputSection;
