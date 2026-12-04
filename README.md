# Lorient study sites

One Astro template for single-page clinical-study landing sites. Each site is a JSON file plus a folder of images. A build produces one site.

## Quick start

Needs Node 22.12 or later.

```powershell
npm install
$env:SITE = "neurocrine-adult-td"
npm run dev        # http://localhost:4321
npm run build      # astro check + build to dist/neurocrine-adult-td/
node dist/neurocrine-adult-td/server/entry.mjs   # serve the production build (pages + /api/submit)
```

The pages are prerendered to static HTML in `dist/<slug>/client/`. Only `/api/submit` runs on the server, through the `@astrojs/node` adapter. To deploy on Netlify, Vercel or similar, swap the adapter in `astro.config.mjs`.

## Adding a site

1. Copy `sites/neurocrine-adult-td.json` to `sites/<new-slug>.json` and edit the copy, colours, org details, questions, GTM ID and Monday board ID.
2. Create `sites/<new-slug>/` with the images the JSON names (`hero.jpg`, `about-study.jpg`, `eligibility.jpg`, `logo.png`, ...). Astro resizes them and generates AVIF/WebP versions.
3. Run `$env:SITE = "<new-slug>"; npm run build`.

### Config notes

- `colors`: seven keys. `dark` (navy), `light` (light blue), `cream`, `ink`, `highlight` (the circle button), `footer` and `footerAccent`. Each one becomes a CSS variable, for example `footerAccent` becomes `--c-footer-accent`. Hover shades are derived in CSS with `color-mix()`.
- `questionnaire.questions[]`: Yes/No questions. `name` is the form field name sent to the API, written in snake_case. `{location}` in a label is replaced with `study.location`.
- `aboutOrg.paragraphsHtml`: trusted HTML, so `<strong>` works. Never put user input here.
- `tracking.gtmId` and `tracking.facebookDomainVerification`: leave them out to disable.

## Structure

```
sites/<slug>.json            per-site content + settings
sites/<slug>/                per-site images
src/lib/site.ts              config types + loader (picks the site from SITE)
src/layouts/Base.astro       <head>, GTM, FB verification, navbar, footer
src/components/              Loader, Navbar, Hero, AboutStudy, Eligibility,
                             Questionnaire, AboutOrg, Footer
src/pages/index.astro        landing page
src/pages/questionnaire-submitted.astro   thank-you page
src/pages/api/submit.ts      form endpoint (Monday.com stub)
src/styles/global.css        fonts, spacing tokens, 12-col grid, type scale
```

## Layout system

Every section uses the same `.container` and `.grid-12`. Spacing comes from tokens in `global.css`, so new components should use these rather than one-off pixel values:

- `--space-1` … `--space-8`: an 8px scale (8, 16, 24, 32, 48, 64, 96, 128).
- `--section-pad`: vertical padding for each section.
- `--stack`: the gap between a section heading and its content.
- `--grid-gap`: the column and row gap.

Below 768px, every child of `.grid-12` spans the full width.

Type uses one fluid scale, and sizes depend only on viewport width:

- `--text-sm`, `--text-base`, `--text-md`, `--text-lg` for body text.
- `--display-sm` through `--display-xl` for headings, applied with the `.display-*` classes.

Headings need no breakpoint overrides. Use these tokens rather than px or `vh` font sizes.

## Form

Field names: `age_18_75`, `td_diagnosis`, `td_medication`, `willing_to_travel`, `full_name`, `city`, `state`, `email`, `phone`, `source`, `board_name`.

- `source` comes from the URL: `fbclid` gives "Facebook", `gclid` gives "Google Ads", otherwise the value of `utm_platform`.
- With JS on, the form posts via `fetch`, shows "Please wait...", then goes to `/questionnaire-submitted` (or shows an inline error).
- Without JS, it does a normal POST and the endpoint answers with a 303 redirect.
- `/api/submit` checks the contact fields, then calls `sendToMonday()`. That function is a **stub**: while `MONDAY_API_TOKEN` is unset or `monday.boardId` starts with `TODO`, it logs the answers (never contact details) and accepts the lead. Once both are set, it throws until the real API call is written.
- The token is read with `astro:env/server` (`getSecret`), so it is never bundled into client code. Copy `.env.example` to `.env` locally.

## What changed from the Webflow export

- jQuery, webflow.js, Finsweet query-param and Google Optimize (shut down in 2023) are gone. The loader, the button and social-icon hovers, and the circle-button reveal are now CSS with a few lines of JS.
- Spacing is rebuilt on the shared grid and tokens instead of copying Webflow's pixel fixes. Colours, type sizes and imagery are kept.
- Contact fields now sit in even pairs. Webflow had State alone on its row.
- The thank-you page no longer carries the old "depression" meta description or the og:image from another site. It is also `noindex`.
- `_source/` holds the fetched original HTML, CSS and assets for reference. It is git-ignored.
