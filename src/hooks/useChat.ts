import { useState, useCallback } from 'react';
import { Message } from '../types';

/**
 * 채팅 메시지 관리 커스텀 훅
 * 메시지 추가, 업데이트 등의 상태 관리를 캡슐화
 */
export const useChat = (initialMessages: Message[] = []) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);

  const addMessage = useCallback((message: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      timestamp: new Date(),
      ...message,
    };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  }, []);

  const updateLastMessage = useCallback((content: string) => {
    setMessages((prev) => {
      if (prev.length === 0) return prev;
      const updated = [...prev];
      updated[updated.length - 1] = {
        ...updated[updated.length - 1],
        content,
      };
      return updated;
    });
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const setMessagesFromSession = useCallback((sessionMessages: Message[]) => {
    setMessages(sessionMessages);
  }, []);

  return {
    messages,
    addMessage,
    updateLastMessage,
    clearMessages,
    setMessagesFromSession,
  };
};
