/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Injected by astro.config.mjs from the SITE env var. */
  readonly SITE_SLUG: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Worker bindings, read with `import { env } from 'cloudflare:workers'` (no @cloudflare/workers-types here). */
declare module 'cloudflare:workers' {
  export const env: {
    /** The shared leads D1 database (src/lib/leads.ts). Set per site in wrangler.jsonc. */
    LEADS?: import('./lib/leads').D1Database;
  };
}
