import React from 'react';
import { Trash2 } from 'lucide-react';

interface ItemListProps {
  items: string[];
  onRemove: (index: number) => void;
}

const ItemList: React.FC<ItemListProps> = ({ items, onRemove }) => {
  if (items.length === 0) return null;

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded-lg">
          <span className="text-gray-700">{item}</span>
          <button
            onClick={() => onRemove(index)}
            className="text-red-500 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ItemList;
