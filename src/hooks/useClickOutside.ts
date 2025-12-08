import { useEffect, RefObject } from 'react';

/**
 * 요소 외부 클릭 감지 커스텀 훅
 * @param ref - 감지할 요소의 ref
 * @param handler - 외부 클릭 시 실행할 함수
 * @param additionalRefs - 추가로 제외할 요소들의 ref 배열
 */
export const useClickOutside = (
  ref: RefObject<HTMLElement>,
  handler: () => void,
  additionalRefs: RefObject<HTMLElement>[] = []
) => {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // 메인 ref 체크
      if (ref.current && ref.current.contains(target)) {
        return;
      }

      // 추가 refs 체크
      for (const additionalRef of additionalRefs) {
        if (additionalRef.current && additionalRef.current.contains(target)) {
          return;
        }
      }

      handler();
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [ref, handler, additionalRefs]);
};

export default useClickOutside;
