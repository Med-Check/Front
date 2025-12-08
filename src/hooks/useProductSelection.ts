import { useState, useCallback } from 'react';
import { drugInfoApi, chatLLMApi } from '../services/api';
import { Entities, Message } from '../types';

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

interface UseProductSelectionProps {
  messages: Message[];
  onAddMessage: (content: string) => void;
  setIsLoading: (loading: boolean) => void;
}

export const useProductSelection = ({
  messages,
  onAddMessage,
  setIsLoading,
}: UseProductSelectionProps) => {
  const [pendingProductSelection, setPendingProductSelection] = useState<PendingProductSelection | null>(null);

  // 단순 정보 조회
  const handleSimpleQuery = useCallback(async (userInput: string, entities: Entities): Promise<string> => {
    try {
      const keyword = entities.drugs[0] || entities.supplements[0];

      if (entities.drugs.length > 0) {
        const searchResult = await drugInfoApi.searchProducts(keyword);
        if (searchResult.candidates.length === 0) {
          return `'${keyword}'에 대한 제품을 찾을 수 없습니다. 다른 이름으로 검색해보세요.`;
        }

        if (searchResult.candidates.length === 1) {
          const candidate = searchResult.candidates[0];
          setPendingProductSelection({ query: userInput, candidates: searchResult.candidates, selectedIndex: 0 });
          return `**${candidate.product_name}**을(를) 말씀하시는 건가요?\n\n**성분**: ${candidate.ingredients.join(', ') || '정보 없음'}\n\n맞으면 "응" 또는 "맞아"라고 답해주세요.`;
        }

        setPendingProductSelection({ query: userInput, candidates: searchResult.candidates, selectedIndex: null });
        return `'${keyword}'에 대해 **${searchResult.candidates.length}개** 제품이 검색되었습니다. 아래에서 선택해주세요.`;
      }

      if (entities.supplements.length > 0) {
        const searchResult = await drugInfoApi.searchSupplements(keyword);
        if (searchResult.candidates.length === 0) {
          return `'${keyword}'에 대한 제품을 찾을 수 없습니다. 다른 이름으로 검색해보세요.`;
        }

        if (searchResult.candidates.length === 1) {
          const candidate = searchResult.candidates[0];
          setPendingProductSelection({ query: userInput, candidates: searchResult.candidates, selectedIndex: 0 });
          return `**${candidate.product_name}**을(를) 말씀하시는 건가요?\n\n**주요 원료**: ${candidate.ingredients.join(', ') || '정보 없음'}\n\n맞으면 "응" 또는 "맞아"라고 답해주세요.`;
        }

        setPendingProductSelection({ query: userInput, candidates: searchResult.candidates, selectedIndex: null });
        return `'${keyword}'에 대해 **${searchResult.candidates.length}개** 제품이 검색되었습니다. 아래에서 선택해주세요.`;
      }

      const result = await drugInfoApi.getInfo({ query: userInput, medications: entities.drugs, supplements: entities.supplements });
      return result.response;
    } catch (error) {
      const chatHistory = messages.map(m => ({ role: m.role, content: m.content }));
      const result = await chatLLMApi.generalChat({
        user_input: `질문: ${userInput}\n\n답변 형식:\n📌 요약 (2-3줄)\n📝 상세 설명\n⚠️ 주의사항 (있다면)`,
        chat_history: chatHistory
      });
      return result.response;
    }
  }, [messages]);

  // 제품 선택 처리
  const handleProductSelection = useCallback(async (userInput: string): Promise<string | null> => {
    if (!pendingProductSelection) return null;

    const input = userInput.trim().toLowerCase();

    if (pendingProductSelection.selectedIndex === 0 &&
        pendingProductSelection.candidates.length === 1 &&
        ['응', '맞아', '네', '어', 'ㅇㅇ', '예', '맞습니다', '그래'].includes(input)) {
      const selectedProduct = pendingProductSelection.candidates[0];
      try {
        const result = await drugInfoApi.getProductDetail(pendingProductSelection.query, selectedProduct.product_name);
        setPendingProductSelection(null);
        return result.response;
      } catch (error) {
        setPendingProductSelection(null);
        return '제품 정보를 조회하는 중 오류가 발생했습니다.';
      }
    }

    const numMatch = input.match(/^(\d+)번?$/);
    if (numMatch) {
      const index = parseInt(numMatch[1]) - 1;
      if (index >= 0 && index < pendingProductSelection.candidates.length) {
        const selectedProduct = pendingProductSelection.candidates[index];
        try {
          const result = await drugInfoApi.getProductDetail(pendingProductSelection.query, selectedProduct.product_name);
          setPendingProductSelection(null);
          return result.response;
        } catch (error) {
          setPendingProductSelection(null);
          return '제품 정보를 조회하는 중 오류가 발생했습니다.';
        }
      }
    }

    if (['아니', '아니요', '취소', '다른거', '아니야'].includes(input)) {
      setPendingProductSelection(null);
      return '알겠습니다. 다른 제품명으로 다시 질문해주세요.';
    }

    return null;
  }, [pendingProductSelection]);

  const handleProductButtonClick = useCallback(async (index: number) => {
    if (!pendingProductSelection) return;

    const selectedProduct = pendingProductSelection.candidates[index];
    setIsLoading(true);

    try {
      const result = await drugInfoApi.getProductDetail(pendingProductSelection.query, selectedProduct.product_name);
      onAddMessage(result.response);
      setPendingProductSelection(null);
    } catch (error) {
      onAddMessage('제품 정보를 조회하는 중 오류가 발생했습니다.');
      setPendingProductSelection(null);
    }

    setIsLoading(false);
  }, [pendingProductSelection, onAddMessage, setIsLoading]);

  const handleDropdownProductSelect = useCallback((productName: string) => {
    if (!pendingProductSelection) return;
    setPendingProductSelection({ ...pendingProductSelection, selectedProduct: productName });
  }, [pendingProductSelection]);

  const handleDropdownProductConfirm = useCallback(async () => {
    if (!pendingProductSelection || !pendingProductSelection.selectedProduct) return;

    setIsLoading(true);

    try {
      const result = await drugInfoApi.getProductDetail(pendingProductSelection.query, pendingProductSelection.selectedProduct);
      onAddMessage(result.response);
      setPendingProductSelection(null);
    } catch (error) {
      onAddMessage('제품 정보를 조회하는 중 오류가 발생했습니다.');
      setPendingProductSelection(null);
    }

    setIsLoading(false);
  }, [pendingProductSelection, onAddMessage, setIsLoading]);

  const handleProductSelectionCancel = useCallback(() => {
    setPendingProductSelection(null);
    onAddMessage('알겠습니다. 다른 제품명으로 다시 질문해주세요.');
  }, [onAddMessage]);

  return {
    pendingProductSelection,
    setPendingProductSelection,
    handleSimpleQuery,
    handleProductSelection,
    handleProductButtonClick,
    handleDropdownProductSelect,
    handleDropdownProductConfirm,
    handleProductSelectionCancel,
  };
};
