import { useState, useCallback } from 'react';
import { drugInfoApi } from '../services/api';

interface ProductCandidate {
  name: string;
  type: 'medication' | 'supplement';
}

interface PendingProductSelection {
  query: string;
  candidates: ProductCandidate[];
  selectedProducts: ProductCandidate[];
}

export const useProductSelection = () => {
  const [pendingProductSelection, setPendingProductSelection] = useState<PendingProductSelection | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const searchProducts = useCallback(async (query: string) => {
    setIsSearching(true);
    try {
      const [medications, supplements] = await Promise.all([
        drugInfoApi.searchProducts(query),
        drugInfoApi.searchSupplements(query),
      ]);

      const candidates: ProductCandidate[] = [
        ...medications.map((m: any) => ({ name: m.name, type: 'medication' as const })),
        ...supplements.map((s: any) => ({ name: s.name, type: 'supplement' as const })),
      ];

      if (candidates.length > 0) {
        setPendingProductSelection({
          query,
          candidates,
          selectedProducts: [],
        });
      }

      return candidates;
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleProductSelect = useCallback((product: ProductCandidate) => {
    setPendingProductSelection((prev) => {
      if (!prev) return null;
      const isSelected = prev.selectedProducts.some((p) => p.name === product.name);
      return {
        ...prev,
        selectedProducts: isSelected
          ? prev.selectedProducts.filter((p) => p.name !== product.name)
          : [...prev.selectedProducts, product],
      };
    });
  }, []);

  const confirmSelection = useCallback(() => {
    const selected = pendingProductSelection?.selectedProducts || [];
    setPendingProductSelection(null);
    return selected;
  }, [pendingProductSelection]);

  const cancelSelection = useCallback(() => {
    setPendingProductSelection(null);
  }, []);

  return {
    pendingProductSelection,
    isSearching,
    searchProducts,
    handleProductSelect,
    confirmSelection,
    cancelSelection,
  };
};
