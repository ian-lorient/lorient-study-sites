# Lorient study sites

Astro templates for single-page clinical-study landing sites. Each site is a JSON file plus a folder of images, and names the template it uses. A build produces one site.

| Template | Look | Sites |
| --- | --- | --- |
| `bold-type` | Giant uppercase headlines on a dark photo hero, General Sans | `neurocrine-adult-td` |
| `pixel-blocks` | Split hero on a warm band, pixel-square decorations, Eudoxus Sans | `janssen-adolescent-mdd` |

## Quick start

Needs Node 22.12 or later.

```powershell
npm install
$env:SITE = "neurocrine-adult-td"   # or janssen-adolescent-mdd
npm run dev        # http://localhost:4321
npm run build      # astro check + build to dist/<slug>/
```

Astro runs one dev server per project. To switch sites, stop it, then set `SITE` and run `npm run dev` again (or `npm run dev -- --force`). The dev server also runs `/api/submit`, so the whole form flow can be tested locally.

## Deploying (Netlify)

The pages are prerendered to static HTML and served from Netlify's CDN. `/api/submit` becomes a Netlify Function through the `@astrojs/netlify` adapter.

Every site is its own Netlify project, all building from this one repo:

1. In Netlify, add a new project from GitHub: `ian-lorient/lorient-study-sites`, branch `main`, base directory empty. The build command and publish folder come from `netlify.toml`.
2. In the project's environment variables, set `SITE` to the site's slug (for example `janssen-adolescent-mdd`). Don't put `SITE` in `netlify.toml`: it would override every project's own value.
3. Optional: set `MONDAY_API_TOKEN` as a secret. Without it, the form runs in stub mode and still accepts leads.

Each push to `main` rebuilds every project. To rebuild a project only when its own site or the shared code changes, set its ignore command (Build settings) to, for example:

```
git diff --quiet $CACHED_COMMIT_REF $COMMIT_REF -- sites/janssen-adolescent-mdd sites/janssen-adolescent-mdd.json src package.json package-lock.json astro.config.mjs netlify.toml
```

`og:image` uses the site JSON's `url`, or Netlify's deploy URL when `url` is unset.

## Adding a site

1. Copy the JSON of a site that uses the template you want to `sites/<new-slug>.json`. Edit the copy, colours, org details, questions, tracking IDs and Monday board.
2. Create `sites/<new-slug>/` with the images the JSON names. Astro resizes them and generates AVIF/WebP versions.
3. Run `$env:SITE = "<new-slug>"; npm run build`.

The content shape for each template is the `*Config` interface in `src/templates/<name>/config.ts`, and `astro check` flags typos in the JSON's types.

### Settings every site has (`BaseConfig` in `src/lib/site.ts`)

- `template`: a folder in `src/templates/`.
- `url`: the production URL. Optional, but needed for an absolute `og:image`.
- `meta`: title and description. `ogImage` is an optional share image in the site folder, resized to a 1200px JPEG.
- `tracking`: `gtmId`, `facebookDomainVerification`, `klaviyoCompanyId`. Leave any of them out to disable.
- `colors`: each key becomes a CSS variable, for example `footerAccent` becomes `--c-footer-accent`. Which keys exist depends on the template.
- `monday`: `boardId` and `boardName` (the hidden `board_name` field).

## Structure

```
sites/<slug>.json                 per-site content + settings (incl. "template")
sites/<slug>/                     per-site images
src/lib/site.ts                   base config type + loader (picks the site from SITE)
src/lib/form.ts                   FormField type shared by forms and the API
src/lib/study-form.ts             client JS for every form: Source, fetch submit
src/layouts/Base.astro            <head>, GTM, Klaviyo, FB verification, og tags, colours
src/styles/global.css             reset, spacing + type tokens, container, 12-col grid
src/pages/index.astro             renders @template/Home.astro
src/pages/questionnaire-submitted.astro   renders @template/ThankYou.astro
src/pages/api/submit.ts           form endpoint (Monday.com stub), validates @template/form
src/templates/<name>/
  config.ts                       the template's content type, `site` typed for it
  form.ts                         its form fields (rendered + validated from this list)
  theme.css                       its fonts, heading classes, token overrides
  Layout.astro                    Base + its navbar and footer
  Home.astro, ThankYou.astro      the two pages
  components/, icons/, fonts/
```

`astro.config.mjs` reads `template` from the site JSON and points the `@template` alias at that folder. Only the chosen template's components, CSS and fonts end up in the build.

### Adding a template

Create `src/templates/<name>/` with the same entry points: `Home.astro`, `ThankYou.astro`, `form.ts` (exporting `fields`), plus a `config.ts` that extends `BaseConfig`. Templates don't share components yet. Copy what you need. `tsconfig.json` maps `@template` to `bold-type` for type-checking only.

## Layout system

Every section uses the same `.container` and `.grid-12`. Spacing comes from tokens in `global.css`, so new components should use these rather than one-off pixel values:

- `--space-1` … `--space-8`: an 8px scale (8, 16, 24, 32, 48, 64, 96, 128).
- `--section-pad`: vertical padding for each section.
- `--stack`: the gap between a section heading and its content.
- `--grid-gap`: the column and row gap.

Below 768px, every child of `.grid-12` spans the full width.

Type uses one fluid scale, and sizes depend only on viewport width:

- `--text-sm`, `--text-base`, `--text-md`, `--text-lg` for body text.
- `--display-sm` through `--display-xl` for headings. Each template's `theme.css` defines the `.display-*` classes and may retune the sizes (pixel-blocks uses a smaller top end).

Use these tokens rather than px or `vh` font sizes.

## Form

Each template's `form.ts` lists its fields: the Yes/No questions from the site JSON plus that template's contact fields. The form renders from that list, and `/api/submit` validates against it.

- bold-type: questions, then `full_name`, `city`, `state`, `email`, `phone`.
- pixel-blocks: `your_name`, `child_name` (optional), questions, `city`, `zip`, `email`, `phone`.
- Both send `source` and `board_name`.

How the form behaves:

- `source` comes from the URL: `fbclid` gives "Facebook", `gclid` gives "Google Ads", otherwise the value of `utm_platform`.
- With JS on, the form posts via `fetch`, shows "Please wait...", then goes to `/questionnaire-submitted` (or shows an inline error).
- Without JS, it does a normal POST and the endpoint answers with a 303 redirect.
- `/api/submit` checks the required fields, the email format and the Yes/No values, then calls `sendToMonday()`. That function is a **stub**: while `MONDAY_API_TOKEN` is unset or `monday.boardId` starts with `TODO`, it logs the answers (never fields marked `contact`) and accepts the lead. Once both are set, it throws until the real API call is written.
- The token is read with `astro:env/server` (`getSecret`), so it is never bundled into client code. Copy `.env.example` to `.env` locally.

## What changed from the Webflow exports

- jQuery, webflow.js, Finsweet query-param and Google Optimize are gone. Interactions are CSS plus a few lines of JS.
- Spacing is rebuilt on the shared grid and tokens instead of copying Webflow's pixel fixes.
- bold-type: contact fields sit in even pairs, and the thank-you page is `noindex` without the other site's meta.
- pixel-blocks: the theme's leftover menu links (Home 1–3, Blog, Vacancy…) and the `/contact` page are dropped. "Contact us" scrolls to the footer contact details. The duplicate hidden Source/BoardName fields are gone. The submit button uses the site's ink colour instead of Webflow's default blue. The pixel-square decorations are drawn in `currentColor`, so they follow the palette. The share image (3.8MB PNG) is served as a resized JPEG.
- `_source/` holds the fetched original HTML, CSS and assets for reference. It is git-ignored.
