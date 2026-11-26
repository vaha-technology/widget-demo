/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BIONIQ_JS_URL?: string;
  readonly VITE_BIONIQ_CSS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
