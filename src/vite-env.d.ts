/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AICONNECT_SITE_KEY?: string;
  readonly VITE_MCP_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
