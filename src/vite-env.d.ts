/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_R_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
