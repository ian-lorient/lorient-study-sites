// @ts-check
import { defineConfig, envField } from 'astro/config';
import netlify from '@astrojs/netlify';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Which site to build. `SITE=neurocrine-adult-td npm run build`
const site = process.env.SITE;
if (!site) {
  throw new Error('Set SITE=<slug> (a file in sites/<slug>.json). Example: SITE=neurocrine-adult-td npm run dev');
}
const configUrl = new URL(`./sites/${site}.json`, import.meta.url);
if (!existsSync(configUrl)) {
  throw new Error(`No site config found at sites/${site}.json`);
}

// Which template that site uses: src/templates/<template>/.
const { template, url } = JSON.parse(readFileSync(configUrl, 'utf8'));
const templateUrl = new URL(`./src/templates/${template}/`, import.meta.url);
if (!template || !existsSync(templateUrl)) {
  throw new Error(`sites/${site}.json: "template" must name a folder in src/templates/ (got ${JSON.stringify(template)})`);
}

export default defineConfig({
  // Production URL from the site JSON, else the Netlify deploy URL. Makes og:image
  // absolute (Facebook needs that).
  site: url || process.env.URL || undefined,
  // Pages are prerendered to static HTML and served from Netlify's CDN. Only
  // /api/submit opts out (prerender = false) and becomes a Netlify Function, so
  // the Monday.com token stays on the server.
  output: 'static',
  // No edge functions here, so skip their local emulation (it needs a recent Deno).
  adapter: netlify({ devFeatures: { images: true, environmentVariables: false, edgeFunctions: false } }),
  // Netlify publishes ./dist; local builds keep one folder per site.
  outDir: process.env.NETLIFY ? './dist' : `./dist/${site}`,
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
    resolve: {
      // src/pages/* and /api/submit import from "@template/...".
      alias: { '@template': fileURLToPath(templateUrl).replace(/[\\/]$/, '') },
    },
  },
});
