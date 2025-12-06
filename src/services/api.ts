const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// 토큰 관리
export const getToken = () => localStorage.getItem('access_token');
export const setToken = (token: string) => localStorage.setItem('access_token', token);
export const removeToken = () => localStorage.removeItem('access_token');
export const getRefreshToken = () => localStorage.getItem('refresh_token');
export const setRefreshToken = (token: string) => localStorage.setItem('refresh_token', token);
export const removeRefreshToken = () => localStorage.removeItem('refresh_token');

// API 요청 헬퍼
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `API Error: ${response.status}`);
  }

  return response.json();
};

// 인증 API
export const authApi = {
  login: async (data: { email: string; password: string }) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  register: async (data: { name: string; email: string; password: string }) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  getMe: async () => {
    return apiRequest('/auth/me');
  },
  updateProfile: async (data: any) => {
    return apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

// 채팅 API
export const chatApi = {
  getSessions: async () => {
    return apiRequest('/chat/sessions');
  },
  createSession: async (title?: string) => {
    return apiRequest('/chat/sessions', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  },
  getSession: async (sessionId: string) => {
    return apiRequest(`/chat/sessions/${sessionId}`);
  },
  deleteSession: async (sessionId: string) => {
    return apiRequest(`/chat/sessions/${sessionId}`, {
      method: 'DELETE',
    });
  },
  addMessage: async (sessionId: string, message: any) => {
    return apiRequest(`/chat/sessions/${sessionId}/messages`, {
      method: 'POST',
      body: JSON.stringify(message),
    });
  },
  getMessages: async (sessionId: string) => {
    return apiRequest(`/chat/sessions/${sessionId}/messages`);
  },
};

// 검색 API
export const searchApi = {
  autocompleteMedications: async (query: string) => {
    return apiRequest(`/search/medications?q=${encodeURIComponent(query)}`);
  },
  autocompleteSupplements: async (query: string) => {
    return apiRequest(`/search/supplements?q=${encodeURIComponent(query)}`);
  },
};

// 의도 분류 API
export const intentApi = {
  classify: async (userInput: string) => {
    return apiRequest('/intent/classify', {
      method: 'POST',
      body: JSON.stringify({ user_input: userInput }),
    });
  },
};

// SSE 기반 상호작용 분석
export const interactionSSE = {
  stream: (
    data: {
      medications: string[];
      supplements: string[];
      mode?: 'simple' | 'thinking';
    },
    callbacks: {
      onProgress?: (step: number, message: string) => void;
      onStream?: (content: string) => void;
      onResult?: (result: any) => void;
      onError?: (error: string) => void;
    }
  ) => {
    const token = getToken();
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/interaction/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(data),
      signal: controller.signal,
    }).then(async (response) => {
      if (!response.ok) {
        throw new Error('스트리밍 시작 실패');
      }

      const reader = response.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const eventData = JSON.parse(line.slice(6));

              if (eventData.type === 'progress' && callbacks.onProgress) {
                callbacks.onProgress(eventData.step, eventData.message);
              } else if (eventData.type === 'stream' && callbacks.onStream) {
                callbacks.onStream(eventData.content);
              } else if (eventData.type === 'result' && callbacks.onResult) {
                callbacks.onResult(eventData.data);
              } else if (eventData.type === 'error' && callbacks.onError) {
                callbacks.onError(eventData.message);
              }
            } catch (e) {
              // JSON 파싱 실패 무시
            }
          }
        }
      }
    }).catch((error) => {
      if (error.name !== 'AbortError' && callbacks.onError) {
        callbacks.onError(error.message);
      }
    });

    return () => controller.abort();
  },
};

// 약물 정보 API
export const drugInfoApi = {
  searchProducts: async (keyword: string) => {
    return apiRequest(`/drug/search?keyword=${encodeURIComponent(keyword)}`);
  },
  searchSupplements: async (keyword: string) => {
    return apiRequest(`/supplement/search?keyword=${encodeURIComponent(keyword)}`);
  },
  getProductDetail: async (query: string, productName: string) => {
    return apiRequest('/drug/detail', {
      method: 'POST',
      body: JSON.stringify({ query, product_name: productName }),
    });
  },
};

// 보고서 API
export const reportApi = {
  getLatestReport: async () => {
    return apiRequest('/report/latest');
  },
  streamAnalysis: (callbacks: {
    onProgress?: (step: number, message: string) => void;
    onComplete?: (data: any) => void;
    onError?: (error: string) => void;
  }) => {
    const token = getToken();
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/report/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      signal: controller.signal,
    }).then(async (response) => {
      if (!response.ok) throw new Error('분석 시작 실패');

      const reader = response.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'progress' && callbacks.onProgress) {
                callbacks.onProgress(data.step, data.message);
              } else if (data.type === 'complete' && callbacks.onComplete) {
                callbacks.onComplete(data);
              } else if (data.type === 'error' && callbacks.onError) {
                callbacks.onError(data.message);
              }
            } catch (e) {}
          }
        }
      }
    }).catch((err) => {
      if (err.name !== 'AbortError' && callbacks.onError) {
        callbacks.onError(err.message);
      }
    });

    return () => controller.abort();
  },
};
