import { Message } from '../types';

/**
 * 새 메시지 생성 헬퍼 함수
 */
export const createMessage = (
  role: 'user' | 'assistant',
  content: string,
  options?: Partial<Message>
): Message => ({
  id: Date.now().toString(),
  role,
  content,
  timestamp: new Date(),
  ...options,
});

/**
 * 사용자 메시지 생성
 */
export const createUserMessage = (content: string): Message =>
  createMessage('user', content);

/**
 * 어시스턴트 메시지 생성
 */
export const createAssistantMessage = (
  content: string,
  options?: Partial<Message>
): Message => createMessage('assistant', content, options);

/**
 * 인사말 메시지 생성
 */
export const getGreetingMessage = (): string => `안녕하세요! 저는 **MEDCHECK** 약물 상호작용 전문 챗봇입니다.

제가 도와드릴 수 있는 것:
- 약물/영양제/음식 간 **상호작용 확인**
- 특정 약물/영양제의 **효능, 부작용 정보**

예시 질문:
- "타이레놀이랑 술 같이 먹어도 돼?"
- "아스피린 효능이 뭐야?"
- "오메가3 부작용 있어?"

궁금한 점이 있으시면 말씀해주세요!`;

/**
 * 범위 외 메시지 생성
 */
export const getOutOfScopeMessage = (): string => `죄송합니다. 저는 **의약품 관련 질문만** 답변드릴 수 있습니다.

제가 도와드릴 수 있는 것:
- "아스피린 효능이 뭐야?" → 특정 약물의 정보 제공
- "타이레놀이랑 술 같이 먹어도 돼?" → 약물 상호작용 확인
- "오메가3 부작용 있어?" → 건강식품 정보 제공

**약물 추천은 불가능**하며, 반드시 의사 또는 약사와 상담하시기 바랍니다.`;

/**
 * 에러 메시지 추출
 */
export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return '알 수 없는 오류가 발생했습니다.';
};
