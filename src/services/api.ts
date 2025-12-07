export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// 토큰 관리
export const getToken = () => localStorage.getItem('token');
export const setToken = (token: string) => localStorage.setItem('token', token);
export const removeToken = () => localStorage.removeItem('token');

// 리프레시 토큰 관리
export const getRefreshToken = () => localStorage.getItem('refreshToken');
export const setRefreshToken = (token: string) => localStorage.setItem('refreshToken', token);
export const removeRefreshToken = () => localStorage.removeItem('refreshToken');

// 사용자 정보 저장
export const setUserData = (user: any) => localStorage.setItem('userData', JSON.stringify(user));
export const getUserData = () => {
  const data = localStorage.getItem('userData');
  return data ? JSON.parse(data) : null;
};
export const removeUserData = () => localStorage.removeItem('userData');

// 토큰 갱신 함수
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach(callback => callback(token));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);
};

const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
      throw new Error('토큰 갱신 실패');
    }

    const data = await response.json();
    setToken(data.access_token);
    return data.access_token;
  } catch (error) {
    // 리프레시 토큰도 만료된 경우
    removeToken();
    removeRefreshToken();
    removeUserData();
    return null;
  }
};

// API 요청 헬퍼
async function apiRequest(endpoint: string, options: RequestInit = {}, retry = true): Promise<any> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    // 401 Unauthorized - 토큰 만료
    if (response.status === 401 && retry) {
      // 토큰 갱신 시도
      if (!isRefreshing) {
        isRefreshing = true;
        const newToken = await refreshAccessToken();
        isRefreshing = false;

        if (newToken) {
          onRefreshed(newToken);
          // 갱신된 토큰으로 재시도
          return apiRequest(endpoint, options, false);
        } else {
          // 리프레시 토큰도 만료됨 - 로그인 페이지로
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
          throw new Error('인증이 만료되었습니다. 다시 로그인해주세요.');
        }
      } else {
        // 이미 갱신 중이면 대기
        return new Promise((resolve) => {
          addRefreshSubscriber((newToken: string) => {
            headers['Authorization'] = `Bearer ${newToken}`;
            resolve(apiRequest(endpoint, options, false));
          });
        });
      }
    }

    // 401이지만 재시도 불가 또는 다른 에러
    if (response.status === 401) {
      removeToken();
      removeRefreshToken();
      removeUserData();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      throw new Error('인증이 만료되었습니다. 다시 로그인해주세요.');
    }

    const error = await response.json().catch(() => ({ detail: '요청 실패' }));
    throw new Error(error.detail || '요청 실패');
  }

  return response.json();
}

// ===== 인증 API =====

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

// API 응답용 사용자 프로필 (DB 필드 포함)
export interface ApiUserProfile {
  id: number;
  name: string;
  email: string;
  age: number | null;
  gender: string | null;
  medications: string[];
  supplements: string[];
  foods: string[];
  conditions: string[];
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: ApiUserProfile;
}

export const authApi = {
  register: async (data: RegisterData): Promise<AuthResponse> => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  login: async (data: LoginData): Promise<AuthResponse> => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getMe: async (): Promise<ApiUserProfile> => {
    return apiRequest('/auth/me');
  },

  updateProfile: async (data: Partial<ApiUserProfile>): Promise<ApiUserProfile> => {
    return apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

// ===== 검색/자동완성 API =====

export interface AutocompleteResult {
  id: string;
  name: string;
  type: string;
  name_en?: string;
  manufacturer?: string;
  ingredient?: string;  // 한국 약품 성분명
}

export const searchApi = {
  autocompleteMedications: async (query: string): Promise<{ results: AutocompleteResult[] }> => {
    return apiRequest(`/search/autocomplete/medications?q=${encodeURIComponent(query)}`);
  },

  autocompleteSupplements: async (query: string): Promise<{ results: AutocompleteResult[] }> => {
    return apiRequest(`/search/autocomplete/supplements?q=${encodeURIComponent(query)}`);
  },
};

// ===== 채팅 API =====

export interface ChatMessageData {
  id: number;
  session_id: number;
  role: 'user' | 'assistant';
  content: string;
  intent?: string;
  entities?: Record<string, string[]>;
  created_at: string;
}

export interface ChatSessionData {
  id: number;
  user_id: number;
  title: string;
  created_at: string;
  updated_at: string;
  messages?: ChatMessageData[];
}

export interface ChatSessionListItem {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  last_message?: string;
}

export const chatApi = {
  // 세션 목록 조회
  getSessions: async (): Promise<ChatSessionListItem[]> => {
    return apiRequest('/chat/sessions');
  },

  // 새 세션 생성
  createSession: async (title?: string): Promise<ChatSessionData> => {
    return apiRequest('/chat/sessions', {
      method: 'POST',
      body: JSON.stringify({ title: title || '새로운 대화' }),
    });
  },

  // 특정 세션 조회 (메시지 포함)
  getSession: async (sessionId: number): Promise<ChatSessionData> => {
    return apiRequest(`/chat/sessions/${sessionId}`);
  },

  // 세션 제목 수정
  updateSession: async (sessionId: number, title: string): Promise<ChatSessionData> => {
    return apiRequest(`/chat/sessions/${sessionId}`, {
      method: 'PUT',
      body: JSON.stringify({ title }),
    });
  },

  // 세션 삭제
  deleteSession: async (sessionId: number): Promise<void> => {
    return apiRequest(`/chat/sessions/${sessionId}`, {
      method: 'DELETE',
    });
  },

  // 메시지 추가
  addMessage: async (
    sessionId: number,
    message: { role: string; content: string; intent?: string; entities?: Record<string, string[]> }
  ): Promise<ChatMessageData> => {
    return apiRequest(`/chat/sessions/${sessionId}/messages`, {
      method: 'POST',
      body: JSON.stringify(message),
    });
  },

  // 세션의 메시지 목록 조회
  getMessages: async (sessionId: number): Promise<ChatMessageData[]> => {
    return apiRequest(`/chat/sessions/${sessionId}/messages`);
  },
};

// ===== 의도 분류 API =====

export interface IntentClassificationResult {
  intent: 'interaction_check' | 'general_question' | 'drug_recommendation' | 'profile_update' | 'greeting' | 'general_chat';
  entities: Record<string, string[]>;
  confidence?: number;
  include_profile?: 'true' | 'false' | 'neutral';
  query_type?: 'product' | 'ingredient' | null;
}

export const intentApi = {
  classify: async (userInput: string): Promise<IntentClassificationResult> => {
    return apiRequest('/intent/classify', {
      method: 'POST',
      body: JSON.stringify({ user_input: userInput }),
    });
  },
};

// ===== 채팅 LLM API =====

export interface ParseModificationRequest {
  user_input: string;
  current_drugs: string[];
  current_supplements: string[];
  current_foods: string[];
}

export interface ParseModificationResult {
  understood: boolean;
  drugs?: string[];
  supplements?: string[];
  foods?: string[];
  message?: string;
}

export interface GeneralChatRequest {
  user_input: string;
  chat_history?: Array<{ role: string; content: string }>;
}

export interface GeneralChatResult {
  response: string;
}

export const chatLLMApi = {
  parseModification: async (data: ParseModificationRequest): Promise<ParseModificationResult> => {
    return apiRequest('/chat/parse-modification', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  generalChat: async (data: GeneralChatRequest): Promise<GeneralChatResult> => {
    return apiRequest('/chat/general-chat', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// ===== 약물 정보 API =====

export interface DrugInfoRequest {
  query: string;
  medications: string[];
  supplements: string[];
  query_type?: 'product' | 'ingredient' | null;
}

export interface DrugInfoResult {
  response: string;
  sources: string[];
}

// 제품 검색 관련 타입
export interface ProductCandidate {
  product_name: string;
  ingredients: string[];
  company?: string;
}

export interface ProductSearchResult {
  keyword: string;
  candidates: ProductCandidate[];
  total_count: number;
}

export interface ProductDetailResult {
  response: string;
  product_name: string;
  ingredients: string[];
  sources: string[];
}

export const drugInfoApi = {
  getInfo: async (data: DrugInfoRequest): Promise<DrugInfoResult> => {
    return apiRequest('/drug/info', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // 제품명 검색 (후보 목록 반환) - 약물
  searchProducts: async (keyword: string): Promise<ProductSearchResult> => {
    return apiRequest('/drug/search', {
      method: 'POST',
      body: JSON.stringify({ keyword }),
    });
  },

  // 영양제 검색 (후보 목록 반환)
  searchSupplements: async (keyword: string): Promise<ProductSearchResult> => {
    return apiRequest('/drug/search-supplements', {
      method: 'POST',
      body: JSON.stringify({ keyword }),
    });
  },

  // 선택된 제품 상세정보 조회
  getProductDetail: async (query: string, productName: string): Promise<ProductDetailResult> => {
    return apiRequest('/drug/product-detail', {
      method: 'POST',
      body: JSON.stringify({ query, product_name: productName }),
    });
  },
};

// ===== 분석 보고서 API =====

export type ReportStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ReportStatusResponse {
  id: number;
  status: ReportStatus;
  created_at: string;
  completed_at: string | null;
  error_message: string | null;
}

export interface ReportDetailResponse {
  id: number;
  status: ReportStatus;
  input_medications: string[];
  input_supplements: string[];
  input_conditions: string[];
  report_markdown: string | null;
  raw_data: any;
  created_at: string;
  completed_at: string | null;
  error_message: string | null;
}

export interface TriggerAnalysisResponse {
  report_id: number;
  status: ReportStatus;
  message: string;
}

export interface ReportProgressEvent {
  step: number;
  message: string;
  status: 'in_progress' | 'completed';
}

export const reportApi = {
  // 최신 분석 상태 조회
  getStatus: async (): Promise<ReportStatusResponse> => {
    return apiRequest('/report/status');
  },

  // 최신 완료된 보고서 조회
  getLatestReport: async (): Promise<ReportDetailResponse> => {
    return apiRequest('/report/latest');
  },

  // 특정 보고서 조회
  getReportById: async (reportId: number): Promise<ReportDetailResponse> => {
    return apiRequest(`/report/${reportId}`);
  },

  // 모든 보고서 목록 조회
  getAllReports: async (limit?: number): Promise<ReportStatusResponse[]> => {
    const params = limit ? `?limit=${limit}` : '';
    return apiRequest(`/report${params}`);
  },

  // SSE 기반 분석 스트리밍
  streamAnalysis: (
    onProgress: (event: ReportProgressEvent) => void,
    onResult: (report: ReportDetailResponse) => void,
    onError: (error: string) => void,
    onDone: () => void
  ): (() => void) => {
    const token = getToken();
    const controller = new AbortController();

    const fetchSSE = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/report/stream`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          signal: controller.signal
        });

        if (!response.ok) {
          if (response.status === 401) {
            removeToken();
            removeUserData();
            window.location.href = '/login';
            throw new Error('인증이 만료되었습니다.');
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('Response body is not readable');
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          let eventType = '';
          let eventData = '';

          for (const line of lines) {
            if (line.startsWith('event: ')) {
              eventType = line.slice(7).trim();
            } else if (line.startsWith('data: ')) {
              eventData = line.slice(6);
            } else if (line === '' && eventType && eventData) {
              try {
                const parsed = JSON.parse(eventData);
                if (eventType === 'progress') {
                  onProgress(parsed);
                } else if (eventType === 'result') {
                  onResult(parsed);
                } else if (eventType === 'error') {
                  onError(parsed.message);
                } else if (eventType === 'done') {
                  onDone();
                }
              } catch (e) {
                console.error('SSE parse error:', e);
              }
              eventType = '';
              eventData = '';
            }
          }
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          onError(err.message || '분석 중 오류가 발생했습니다.');
        }
      }
    };

    fetchSSE();
    return () => controller.abort();
  }
};

// ===== SSE 상호작용 분석 API =====

export interface SSEInteractionRequest {
  drugs: string[];
  supplements: string[];
  foods: string[];
  conditions: string[];  // 질환 정보
  user_query: string;
  mode: 'simple' | 'thinking';
  include_profile: boolean;
  // 사용자가 직접 입력한 엔티티 (음식만 입력 여부 판단용)
  user_input_drugs: string[];
  user_input_supplements: string[];
  // 사용자가 선택한 제품 (multiple_matches에서 선택된 제품)
  selected_products?: Record<string, string>;
}

// Pre-check API 타입
export interface PreCheckRequest {
  drugs: string[];
  supplements: string[];
}

export interface PreCheckProductCandidate {
  product_name: string;
  ingredients: string[];
}

export interface PreCheckResponse {
  multiple_matches: Record<string, PreCheckProductCandidate[]>;
  needs_selection: boolean;
}

export interface SSEProgressEvent {
  step: number;
  message: string;
  status: 'in_progress' | 'completed';
  details?: {
    // Step 1: 프로필 확인
    profile_drugs?: string[];
    profile_supplements?: string[];
    profile_conditions?: string[];
    input_drugs?: string[];
    input_supplements?: string[];
    input_foods?: string[];
    merged_drugs?: string[];
    merged_supplements?: string[];
    include_profile?: boolean;
    // Step 2: 약물/영양제 매핑
    drug_mappings?: Record<string, { drugbank_ids: string[]; product_name: string }>;
    supplement_mappings?: Record<string, { drugbank_ids: string[]; product_name: string }>;
    total_drugbank_ids?: number;
    mapped_ingredients?: string[];
    unmapped_ingredients?: string[];
    // Step 3: DrugBank 조회
    found_drugs_count?: number;
    found_drugs?: Array<{ name: string; drugbank_id: string }>;
    drugbank_interactions_count?: number;
    categories_count?: number;
    food_interactions_count?: number;
    contraindications_count?: number;
    populations_count?: number;
    // Step 4: FAERS 분석
    faers_reports_count?: number;
    serious_reports_count?: number;
    found_supplements_count?: number;
  };
}

export interface SSEResultEvent {
  report: any;
  raw_data: any;
}

/**
 * SSE 기반 상호작용 분석 스트리밍
 * @param request 분석 요청 데이터
 * @param onProgress 진행 상황 콜백
 * @param onResult 최종 결과 콜백
 * @param onError 에러 콜백
 * @param onStreamToken LLM 응답 스트리밍 토큰 콜백 (선택)
 * @returns abort 함수
 */
export const interactionSSE = {
  stream: (
    request: SSEInteractionRequest,
    onProgress: (event: SSEProgressEvent) => void,
    onResult: (event: SSEResultEvent) => void,
    onError: (error: string) => void,
    onStreamToken?: (token: string) => void
  ): (() => void) => {
    const token = getToken();

    // fetch로 SSE 연결 (POST 요청 지원을 위해)
    const controller = new AbortController();

    const fetchSSE = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/interactions/check/stream`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify(request),
          signal: controller.signal
        });

        if (!response.ok) {
          if (response.status === 401) {
            removeToken();
            removeUserData();
            window.location.href = '/login';
            throw new Error('인증이 만료되었습니다.');
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('Response body is not readable');
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // SSE 이벤트 파싱
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';  // 마지막 불완전한 라인 보존

          let currentEvent = '';
          let currentData = '';

          for (const line of lines) {
            if (line.startsWith('event: ')) {
              currentEvent = line.slice(7).trim();
            } else if (line.startsWith('data: ')) {
              currentData = line.slice(6);
            } else if (line === '' && currentEvent && currentData) {
              // 이벤트 처리
              try {
                const data = JSON.parse(currentData);

                switch (currentEvent) {
                  case 'progress':
                    onProgress(data as SSEProgressEvent);
                    break;
                  case 'result':
                    onResult(data as SSEResultEvent);
                    break;
                  case 'stream':
                    // LLM 응답 스트리밍 토큰
                    if (onStreamToken && data.token) {
                      onStreamToken(data.token);
                    }
                    break;
                  case 'stream_start':
                    // 스트리밍 시작 - 빈 문자열로 onStreamToken 호출하여 UI 상태 전환
                    if (onStreamToken) {
                      onStreamToken('');
                    }
                    break;
                  case 'stream_end':
                    // 스트리밍 완료
                    break;
                  case 'error':
                    onError(data.message);
                    break;
                  case 'done':
                    // 완료 - 특별한 처리 불필요
                    break;
                }
              } catch (e) {
                console.error('SSE 데이터 파싱 오류:', e);
              }

              currentEvent = '';
              currentData = '';
            }
          }
        }
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('SSE 연결 오류:', error);
          onError(error.message || 'SSE 연결 실패');
        }
      }
    };

    fetchSSE();

    // abort 함수 반환
    return () => controller.abort();
  },

  // 분석 전 제품 매칭 확인 (여러 제품이 매칭되면 선택 요청)
  preCheck: async (request: PreCheckRequest): Promise<PreCheckResponse> => {
    return apiRequest('/interactions/check/pre-check', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }
};
