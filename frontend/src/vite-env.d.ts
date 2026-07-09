/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** When 'true', the app runs against built-in mock data (no backend needed). */
  readonly VITE_USE_MOCK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
