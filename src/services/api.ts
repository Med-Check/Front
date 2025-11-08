const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// 토큰 관리
export const getToken = () => localStorage.getItem('access_token');
export const setToken = (token: string) => localStorage.setItem('access_token', token);
export const removeToken = () => localStorage.removeItem('access_token');
export const getRefreshToken = () => localStorage.getItem('refresh_token');
export const setRefreshToken = (token: string) => localStorage.setItem('refresh_token', token);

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
    throw new Error(`API Error: ${response.status}`);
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
