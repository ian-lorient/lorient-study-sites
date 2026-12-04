// @ts-check
import { defineConfig, envField } from 'astro/config';
import node from '@astrojs/node';
import { existsSync } from 'node:fs';

// Which site to build. `SITE=neurocrine-adult-td npm run build`
const site = process.env.SITE;
if (!site) {
  throw new Error('Set SITE=<slug> (a file in sites/<slug>.json). Example: SITE=neurocrine-adult-td npm run dev');
}
if (!existsSync(new URL(`./sites/${site}.json`, import.meta.url))) {
  throw new Error(`No site config found at sites/${site}.json`);
}

export default defineConfig({
  // Pages are prerendered to static HTML. Only /api/submit opts out
  // (prerender = false) so the Monday.com token can stay on the server.
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  outDir: `./dist/${site}`,
  // Astro 7 defaults to 'jsx' whitespace rules; keep normal HTML whitespace.
  compressHTML: true,
  build: { inlineStylesheets: 'auto' },
  env: {
    schema: {
      // Read at runtime on the server only (astro:env/server). Never bundled.
      MONDAY_API_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: {
    define: {
      // Lets src/lib/site.ts pick the right sites/<slug>.json at build time.
      'import.meta.env.SITE_SLUG': JSON.stringify(site),
    },
  },
});
