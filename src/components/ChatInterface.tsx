import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { ChatSession, Message, IntentClassification, Entities } from '../types';
import ChatMessage from './ChatMessage';

interface ChatInterfaceProps {
  session: ChatSession;
  onUpdateSession: (sessionId: string, messages: Message[]) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  session,
  onUpdateSession,
}) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>(session.messages);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(session.messages);
  }, [session.id, session.messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ==================== 의도 분류 및 처리 ====================

  // 🎯 의도 분류
  const classifyIntent = async (userInput: string): Promise<IntentClassification> => {
    const token = localStorage.getItem('token');
    const isLoggedIn = !!token;

    console.log('🔍 의도 분류 시작:', userInput);
    console.log('🔑 로그인 상태:', isLoggedIn);

    const prompt = `
당신은 건강·의료 챗봇의 의도 분류 전문가입니다.
사용자 질문을 다음 5가지 의도 중 하나로 분류하세요:

1. interaction_check (일반 상호작용 질의)
   - 2개 이상의 약물/영양제/음식 조합 질문
   - ⚠️ 비로그인 상태일 때만 사용

2. personalized_check (개인 맞춤 상호작용)
   - 2개 이상의 약물/영양제/음식 조합 질문
   - ⚠️ 로그인 상태일 때 사용 (모든 상호작용 질문)

3. simple_query (단일 정보 조회)
   - 1개 항목에 대한 정보
   - 예: "오메가3 효능이 뭐야?"

4. general_info (일반 대화)
   - 인사, 감사 등

5. out_of_scope (범위 외)
   - 의료/건강 무관

현재 사용자: ${isLoggedIn ? '로그인' : '비로그인'} 상태
사용자 질문: "${userInput}"

JSON 형식으로만 응답:
{
  "intent": "...",
  "entities": {
    "drugs": [],
    "supplements": [],
    "foods": []
  }
}
`;

    try {
      const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

      if (!apiKey) {
        console.error('❌ OpenAI API 키가 설정되지 않았습니다.');
        throw new Error('OpenAI API 키가 없습니다. .env 파일을 확인하세요.');
      }

      console.log('📡 OpenAI API 호출 중...');

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o',  
          messages: [
            { role: 'system', content: '의도 분류 전문가. JSON만 출력.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.3,
          max_tokens: 500
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ OpenAI API 오류:', errorData);
        throw new Error(`OpenAI API 오류: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ OpenAI 응답 받음:', data);

      let responseText = data.choices[0].message.content.trim();
      responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

      console.log('📝 파싱 전 응답:', responseText);

      const classification = JSON.parse(responseText);

      // 안전장치: 로그인 상태 재확인
      if (isLoggedIn && classification.intent === 'interaction_check') {
        classification.intent = 'personalized_check';
      }
      if (!isLoggedIn && classification.intent === 'personalized_check') {
        classification.intent = 'interaction_check';
      }

      classification.is_logged_in = isLoggedIn;
      console.log('🎯 분류 결과:', classification);
      return classification;

    } catch (error) {
      console.error('❌ classifyIntent 에러:', error);
      throw error;
    }
  };

  // 🔵 1. 일반 상호작용 체크 (비로그인)
  const handleInteractionCheck = async (entities: Entities): Promise<string> => {
    console.log('🔵 일반 상호작용 체크');
    
    try {
      const nutrients = await decomposeSupplements(entities.supplements);
      
      const backendPayload = {
        drugs: entities.drugs,
        nutrients: nutrients,
        foods: entities.foods
      };
      
      console.log('백엔드 전송:', backendPayload);
      
      // TODO: 백엔드 API 호출
      // const response = await fetch('http://localhost:5000/api/check-interaction', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(backendPayload)
      // });
      // const result = await response.json();
      
      const gptPrompt = `
다음 항목들의 상호작용을 분석해주세요:

약물: ${entities.drugs.join(', ') || '없음'}
영양성분: ${nutrients.map(n => `${n.nutrient}(${n.source})`).join(', ') || '없음'}
음식: ${entities.foods.join(', ') || '없음'}

일반적인 상호작용 정보를 제공:
1. 상호작용 여부
2. 위험도 (안전/주의/위험)
3. 주의사항
4. 권장사항
`;

      return await callGPT(gptPrompt);
      
    } catch (error) {
      console.error('오류:', error);
      return '상호작용 정보를 가져오는 중 오류가 발생했습니다.';
    }
  };

  // 🟢 2. 개인 맞춤 체크 (로그인)
  const handlePersonalizedCheck = async (entities: Entities): Promise<string> => {
    console.log('🟢 개인 맞춤 체크');
    
    try {
      const nutrients = await decomposeSupplements(entities.supplements);
      
      const token = localStorage.getItem('token');
      const backendPayload = {
        drugs: entities.drugs,
        nutrients: nutrients,
        foods: entities.foods
      };
      
      console.log('개인 맞춤 백엔드 전송:', backendPayload);
      
      // TODO: 백엔드 개인 맞춤 API 호출
      // const response = await fetch('http://localhost:5000/api/personalized-check', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${token}`
      //   },
      //   body: JSON.stringify(backendPayload)
      // });
      // const result = await response.json();
      
      return `
[👤 개인 맞춤 분석]

분석 항목:
- 약물: ${entities.drugs.join(', ') || '없음'}
- 영양성분: ${nutrients.map(n => `${n.nutrient}(${n.source})`).join(', ') || '없음'}
- 음식: ${entities.foods.join(', ') || '없음'}

⚠️ 백엔드 연동 후 제공 예정:
1. 현재 복용 중인 약물과의 상호작용
2. 질환별 주의사항
3. 나이/성별 맞춤 정보
4. 개인화된 위험도 평가

(현재 개발 중)
`;
      
    } catch (error) {
      console.error('오류:', error);
      return '개인 맞춤 분석 중 오류가 발생했습니다.';
    }
  };

  // 🔷 3. 단순 정보 조회
  const handleSimpleQuery = async (userInput: string): Promise<string> => {
    console.log('🔷 단순 정보 조회');
    
    const prompt = `
질문: ${userInput}

답변 형식:
📌 요약 (2-3줄)
📝 상세 설명
⚠️ 주의사항 (있다면)
`;

    return await callGPT(prompt);
  };

  // 💬 4. 일반 대화
  const handleGeneralInfo = async (userInput: string): Promise<string> => {
    console.log('💬 일반 대화');
    
    const prompt = `
친근한 건강 상담 챗봇으로 응답하세요.
사용자: ${userInput}

짧고 친근하게 답변하되, 필요시 약물/건강 관련 도움 제안.
`;

    return await callGPT(prompt);
  };

  // ❌ 5. 범위 외
  const handleOutOfScope = async (): Promise<string> => {
    return `
죄송합니다. 저는 **약물 상호작용 및 건강 정보 전문 챗봇**입니다. 🏥

제가 도와드릴 수 있는 것:
✅ 약물, 영양제, 음식 간의 상호작용
✅ 특정 약물/영양제의 효능과 부작용
✅ 질환과 약물의 관계
✅ 건강 관련 일반 정보

예시 질문:
💊 "타이레놀이랑 술 같이 먹어도 돼?"
🥗 "오메가3 효능이 뭐야?"
🏥 "고혈압 있는데 이부프로펜 괜찮아?"

건강 관련 질문이 있으시면 언제든 물어봐주세요! 😊
`;
  };

  // 🧪 영양제 → 영양성분 분해
  const decomposeSupplements = async (supplements: string[]): Promise<Array<{nutrient: string, source: string}>> => {
    if (supplements.length === 0) return [];
    
    console.log('🧪 영양제 분해:', supplements);
    
    try {
      // TODO: 외부 API 연동
      const prompt = `
다음 영양제들의 주요 영양성분 추출:
${supplements.map(s => `- ${s}`).join('\n')}

JSON 형식으로만 응답:
[
  {
    "supplement": "영양제명",
    "nutrients": ["성분1", "성분2"]
  }
]
`;

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            { role: 'system', content: '영양성분 추출 전문가. JSON만 출력.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.3,
          max_tokens: 1000
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ 영양제 분해 API 오류:', errorData);
        throw new Error(`API 오류: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      let responseText = data.choices[0].message.content.trim();
      responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      
      const decomposed = JSON.parse(responseText);
      
      const nutrients: Array<{nutrient: string, source: string}> = [];
      decomposed.forEach((item: any) => {
        item.nutrients.forEach((nutrient: string) => {
          nutrients.push({ nutrient, source: item.supplement });
        });
      });
      
      console.log('✅ 분해 완료:', nutrients);
      return nutrients;
      
    } catch (error) {
      console.error('영양제 분해 오류:', error);
      return supplements.map(s => ({ nutrient: s, source: s }));
    }
  };

  // 💬 GPT 호출
  const callGPT = async (userPrompt: string): Promise<string> => {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: '약물 상호작용 전문 상담 챗봇. 정확하고 이해하기 쉽게 답변.'
            },
            ...messages.map(m => ({ role: m.role, content: m.content })),
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.7,
          max_tokens: 1500
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ callGPT API 오류:', errorData);
        throw new Error(`API 오류: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ callGPT 응답 성공');
      return data.choices[0].message.content;

    } catch (error) {
      console.error('❌ callGPT 에러:', error);
      throw error;
    }
  };

  // ==================== 메인 핸들러 ====================

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    const userInput = input.trim();
    setInput('');
    setIsLoading(true);

    try {
      const classification = await classifyIntent(userInput);

      let assistantResponse: string;

      switch (classification.intent) {
        case 'interaction_check':
          assistantResponse = await handleInteractionCheck(classification.entities);
          break;

        case 'personalized_check':
          assistantResponse = await handlePersonalizedCheck(classification.entities);
          break;

        case 'simple_query':
          assistantResponse = await handleSimpleQuery(userInput);
          break;

        case 'general_info':
          assistantResponse = await handleGeneralInfo(userInput);
          break;

        case 'out_of_scope':
          assistantResponse = await handleOutOfScope();
          break;

        default:
          assistantResponse = "요청을 처리할 수 없습니다.";
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantResponse,
        timestamp: new Date(),
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);
      onUpdateSession(session.id, finalMessages);
      setIsLoading(false);

    } catch (error) {
      console.error('❌ 오류:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '오류가 발생했습니다. 다시 시도해주세요.',
        timestamp: new Date(),
      };

      const finalMessages = [...updatedMessages, errorMessage];
      setMessages(finalMessages);
      onUpdateSession(session.id, finalMessages);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 overflow-y-auto p-6 space-y-4" style={{ maxHeight: 'calc(100vh - 200px)' }}>
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-700 mb-2">
                약물 상호작용 챗봇에 오신 것을 환영합니다
              </h2>
              <p className="text-gray-500">
                약물, 영양제, 질환에 대해 궁금한 점을 물어보세요.
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                  AI
                </div>
                <div className="flex-1 bg-gray-100 rounded-lg p-4">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div className="border-t border-gray-200 p-4 bg-white fixed bottom-0 right-0 left-0" style={{ left: '320px' }}>
        <div className="flex items-end space-x-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="메시지를 입력하세요..."
            className="flex-1 resize-none border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-h-32"
            rows={1}
            disabled={isLoading}
          />
          <button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            className="bg-indigo-600 text-white p-3 rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;