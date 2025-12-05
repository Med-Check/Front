interface ProductCandidate {
  name: string;
  type: 'medication' | 'supplement';
}

interface ProductSelectionUIProps {
  candidates: ProductCandidate[];
  selectedProducts: ProductCandidate[];
  onSelect: (product: ProductCandidate) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

const ProductSelectionUI = ({
  candidates,
  selectedProducts,
  onSelect,
  onConfirm,
  onCancel,
}: ProductSelectionUIProps) => {
  const isSmallList = candidates.length < 10;

  return (
    <div className="p-4 bg-gray-50 rounded-lg">
      <p className="text-sm text-gray-600 mb-3">
        여러 제품이 검색되었습니다. 분석할 제품을 선택해주세요:
      </p>

      {isSmallList ? (
        <div className="flex flex-wrap gap-2 mb-4">
          {candidates.map((product) => {
            const isSelected = selectedProducts.some((p) => p.name === product.name);
            return (
              <button
                key={product.name}
                onClick={() => onSelect(product)}
                className={`px-3 py-1.5 rounded-full text-sm ${
                  isSelected
                    ? 'bg-blue-500 text-white'
                    : 'bg-white border border-gray-300 hover:border-blue-500'
                }`}
              >
                {product.name}
                <span className="ml-1 text-xs opacity-70">
                  ({product.type === 'medication' ? '약물' : '영양제'})
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <select
          onChange={(e) => {
            const product = candidates.find((c) => c.name === e.target.value);
            if (product) onSelect(product);
          }}
          className="w-full p-2 border rounded-lg mb-4"
        >
          <option value="">제품 선택...</option>
          {candidates.map((product) => (
            <option key={product.name} value={product.name}>
              {product.name} ({product.type === 'medication' ? '약물' : '영양제'})
            </option>
          ))}
        </select>
      )}

      <div className="flex gap-2">
        <button
          onClick={onConfirm}
          disabled={selectedProducts.length === 0}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
        >
          선택 완료 ({selectedProducts.length}개)
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
        >
          취소
        </button>
      </div>
    </div>
  );
};

export default ProductSelectionUI;
