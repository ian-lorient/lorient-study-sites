/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Injected by astro.config.mjs from the SITE env var. */
  readonly SITE_SLUG: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
