// @ts-check
import { defineConfig, envField } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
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

// Which template that site uses: src/templates/<template>/. TEMPLATE=<name> overrides
// it for a local preview, e.g. to see a site in another template with the same JSON.
const json = JSON.parse(readFileSync(configUrl, 'utf8'));
const { url } = json;
const template = process.env.TEMPLATE || json.template;
const templateUrl = new URL(`./src/templates/${template}/`, import.meta.url);
if (!template || !existsSync(templateUrl)) {
  throw new Error(`sites/${site}.json: "template" must name a folder in src/templates/ (got ${JSON.stringify(template)})`);
}

// Each site deploys as its own Cloudflare Worker, named after its slug. That name
// comes from the matching env in wrangler.jsonc.
process.env.CLOUDFLARE_ENV ??= site;

export default defineConfig({
  // Production URL from the site JSON. Makes og:image absolute (Facebook needs that).
  site: url || undefined,
  // Pages are prerendered to static HTML and served as Worker static assets. Only
  // /api/submit opts out (prerender = false) and runs in the Worker, so the
  // Monday.com token stays on the server.
  output: 'static',
  adapter: cloudflare({
    // Resize images with Sharp at build time; every page is prerendered, so no
    // Cloudflare Images binding is needed.
    imageService: 'compile',
    // Build pages in Node, as before (Sharp and import.meta.glob of images).
    prerenderEnvironment: 'node',
  }),
  // No sessions, so no KV namespace gets provisioned.
  session: false,
  outDir: `./dist/${site}`,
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
