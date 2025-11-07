/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OPENAI_API_KEY: string
  // 다른 환경 변수들도 여기 추가 가능
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}