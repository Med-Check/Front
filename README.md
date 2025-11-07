# 약물 상호작용 챗봇 프론트엔드

React + TypeScript + Vite로 구축된 약물 상호작용 상담 챗봇 애플리케이션입니다.

## 주요 기능

### 1. 로그인 & 회원가입
- 이메일/비밀번호 기반 인증
- 로그인 상태 관리 (localStorage)

### 2. 메인 페이지
- **채팅 인터페이스**: ChatGPT와 유사한 대화형 인터페이스
- **사이드바**: 채팅 기록 관리 및 새 대화 시작
- **프로필 편집**: 모달을 통한 사용자 정보 수정
  - 나이, 성별
  - 복용 중인 약품
  - 복용 중인 영양제
  - 앓고 있는 질환
- **약물 점검**: 현재 복용 중인 약품에 대한 레포트 (백엔드 연동 대기)

## 기술 스택

- **React 18** - UI 라이브러리
- **TypeScript** - 타입 안정성
- **Vite** - 빌드 도구
- **React Router** - 라우팅
- **Tailwind CSS** - 스타일링
- **Lucide React** - 아이콘
- **Axios** - HTTP 클라이언트 (백엔드 연동용)

## 설치 및 실행

### 1. 의존성 설치
\`\`\`bash
npm install
\`\`\`

### 2. 개발 서버 실행
\`\`\`bash
npm run dev
\`\`\`

개발 서버는 기본적으로 `http://localhost:5173`에서 실행됩니다.

### 3. 프로덕션 빌드
\`\`\`bash
npm run build
\`\`\`

빌드된 파일은 `dist` 폴더에 생성됩니다.

### 4. 프로덕션 미리보기
\`\`\`bash
npm run preview
\`\`\`

## 프로젝트 구조

\`\`\`
src/
├── components/          # 재사용 가능한 컴포넌트
│   ├── ChatInterface.tsx    # 채팅 인터페이스
│   ├── ChatMessage.tsx      # 개별 메시지 컴포넌트
│   ├── ChatSidebar.tsx      # 채팅 기록 사이드바
│   ├── ProfileModal.tsx     # 프로필 편집 모달
│   └── ReportModal.tsx      # 약물 점검 레포트 모달
├── pages/              # 페이지 컴포넌트
│   ├── LoginPage.tsx        # 로그인 페이지
│   ├── RegisterPage.tsx     # 회원가입 페이지
│   └── MainPage.tsx         # 메인 페이지
├── types.ts            # TypeScript 타입 정의
├── App.tsx             # 메인 앱 컴포넌트
├── main.tsx            # 엔트리 포인트
└── index.css           # 전역 스타일
\`\`\`

## TODO: 백엔드 연동

현재 프론트엔드는 다음 기능에 대한 백엔드 연동을 대기 중입니다:

### 1. 인증 API
\`\`\`typescript
// 로그인
POST /api/auth/login
Body: { email: string, password: string }
Response: { token: string, user: UserInfo }

// 회원가입
POST /api/auth/register
Body: { name: string, email: string, password: string }
Response: { success: boolean }
\`\`\`

### 2. 채팅 API (GPT)
\`\`\`typescript
// 메시지 전송
POST /api/chat/message
Body: { 
  sessionId: string, 
  message: string,
  userProfile: UserProfile 
}
Response: { 
  reply: string,
  sessionId: string 
}
\`\`\`

### 3. 프로필 API
\`\`\`typescript
// 프로필 조회
GET /api/profile
Response: UserProfile

// 프로필 업데이트
PUT /api/profile
Body: UserProfile
Response: { success: boolean }
\`\`\`

### 4. 약물 점검 API
\`\`\`typescript
// 약물 상호작용 점검
POST /api/medication/check
Body: { 
  medications: string[],
  supplements: string[],
  conditions: string[]
}
Response: MedicationReport
\`\`\`

## 백엔드 연동 가이드

### ChatInterface.tsx - 채팅 메시지 전송
현재 `handleSendMessage` 함수의 TODO 부분을 다음과 같이 수정:

\`\`\`typescript
const handleSendMessage = async () => {
  // ... 기존 코드 ...
  
  try {
    const response = await axios.post('/api/chat/message', {
      sessionId: session.id,
      message: input.trim(),
      userProfile: userProfile // MainPage에서 전달받아야 함
    });
    
    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response.data.reply,
      timestamp: new Date(),
    };
    
    // ... 나머지 코드 ...
  } catch (error) {
    console.error('메시지 전송 오류:', error);
  }
};
\`\`\`

### LoginPage.tsx - 로그인 API 연동
\`\`\`typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');

  try {
    const response = await axios.post('/api/auth/login', {
      email,
      password
    });
    
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('userEmail', email);
    navigate('/main');
  } catch (err) {
    setError('로그인에 실패했습니다. 다시 시도해주세요.');
  }
};
\`\`\`

### RegisterPage.tsx - 회원가입 API 연동
\`\`\`typescript
const handleSubmit = async (e: React.FormEvent) => {
  // ... 유효성 검사 ...
  
  try {
    await axios.post('/api/auth/register', {
      name: formData.name,
      email: formData.email,
      password: formData.password
    });
    
    navigate('/login');
  } catch (err) {
    setError('회원가입에 실패했습니다. 다시 시도해주세요.');
  }
};
\`\`\`

## 환경 변수 설정

프로덕션 환경에서는 `.env` 파일을 생성하여 API 엔드포인트를 설정하세요:

\`\`\`
VITE_API_URL=https://your-backend-api.com
\`\`\`

그리고 axios 인스턴스를 생성하여 사용:

\`\`\`typescript
// src/api/axios.ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터 - 토큰 자동 추가
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = \`Bearer \${token}\`;
  }
  return config;
});

export default api;
\`\`\`

## 라이선스

MIT
