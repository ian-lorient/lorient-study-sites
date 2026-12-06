# Lorient study sites

Astro templates for single-page clinical-study landing sites. Each site is a JSON file plus a folder of images, and names the template it uses. A build produces one site.

| Template | Look | Sites |
| --- | --- | --- |
| `adult` | Giant uppercase headlines on a dark photo hero, General Sans | `neurocrine-adult-td`, `livanova-depression`, `biohaven-ocd`, `maplight-autism`, `vistagen-sad`, `vanda-insomnia` |
| `adult-warm` | Warm and human: cream and terracotta, Fraunces serif headings, Figtree body, form straight under the hero, sticky mobile CTA. Reads the same JSON as `adult` | `neurocrine-adult-td-warm` (A/B variant of `neurocrine-adult-td`: same content, own Worker), `janssen-adult-mdd` |
| `children` | Split hero on a warm band, pixel-square decorations, Eudoxus Sans | `janssen-adolescent-mdd`, `child-migraine`, `child-autism`, `intracellular-autism` |
| `pastel` | Research-site page built from a list of sections: pastel bands, photos a coloured panel slides off, a hero with a wave along the bottom, Open Sans. Covers an organisation page (no form) and a study page | `baber-research-group`, `aesthetic-dermatology` |
| `clinical` | Practice (clinic) site built from a list of sections: bold Poppins headings with a brush-stroke underline on one word, rounded photos, teal cards, a soft pink blob, a navy footer and a contact form | `baber-psych` |

## Quick start

Needs Node 22.12 or later.

```powershell
npm install
$env:SITE = "neurocrine-adult-td"   # or janssen-adolescent-mdd
npm run dev        # http://localhost:4321
npm run build      # astro check + build to dist/<slug>/
```

To see a site in another template without editing its JSON, set `TEMPLATE` too, for example `$env:TEMPLATE = "adult-warm"` (clear it with `Remove-Item Env:TEMPLATE`). It only affects local builds; deploys use the JSON's `template`.

Astro runs one dev server per project. To switch sites, stop it, then set `SITE` and run `npm run dev` again (or `npm run dev -- --force`). The dev server also runs `/api/submit`, so the whole form flow can be tested locally.

## Deploying (Cloudflare Workers)

Each site is its own Cloudflare Worker, built through the `@astrojs/cloudflare` adapter. The pages are prerendered to static HTML and served as the Worker's static assets. Only `/api/submit` runs Worker code.

`wrangler.jsonc` has one `env` per site, and the env's `name` is the Worker's name. `astro.config.mjs` sets `CLOUDFLARE_ENV` to `SITE`, so a build picks its own env. **A new site needs an entry there**, or its build stops with "No environment found in configuration".

GitHub Actions deploys (`.github/workflows/deploy.yml`). On a push to `main`, it deploys only the sites the push affects (`.github/scripts/affected-sites.mjs`):

- `sites/<slug>.json` or `sites/<slug>/…`: that site.
- `src/templates/<name>/…`: every site on that template.
- `README.md`, `.github/`, `.gitignore`: nothing.
- Anything else (shared `src/`, `astro.config.mjs`, `wrangler.jsonc`, dependencies): every site.

Each site builds and deploys in its own job, so one failing site doesn't stop the others. To deploy by hand, open Actions → Deploy → Run workflow, and enter a slug or `all`.

`wrangler deploy` creates a Worker the first time it deploys, so a new site needs no setup in Cloudflare.

One-time setup:

1. Create a Cloudflare API token (My Profile → API Tokens → Create Token → "Edit Cloudflare Workers" template). Add **D1: Edit** to its account permissions: the workflow creates the shared `leads` database and every site links to it.
2. In GitHub (repo → Settings → Secrets and variables → Actions), add secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` (shown on the Workers & Pages overview).
3. On any Worker that was connected to the repo in Cloudflare, disconnect it (Worker → Settings → Build → Disconnect), or it deploys twice.

Optional, per site: add `MONDAY_API_TOKEN` as a **secret** (Worker → Settings → Variables and Secrets, or `npx wrangler secret put MONDAY_API_TOKEN --name <slug>`). Deploys keep it. Without it, Monday.com is skipped; leads are still saved to the lead log (see [Leads](#leads)).

To deploy from this machine instead: `$env:SITE = "<slug>"; npm run build; npx wrangler deploy` (needs `npx wrangler login` once).

Set `url` in the site JSON to the custom domain once the site has one. Without it, `og:image` is relative (social previews show no picture), and the canonical link, `og:url`, the sitemap entry and the `pastel` and `clinical` templates' structured data (MedicalOrganization JSON-LD) are all left out. Don't set it to the `*.workers.dev` address: the canonical link would point search engines there.

## Adding a site

1. Copy the JSON of a site that uses the template you want to `sites/<new-slug>.json`. Edit the copy, colours, org details, questions, tracking IDs and Monday board.
2. Add its env to `wrangler.jsonc` with the `LEADS` binding, copied from another site: `"<new-slug>": { "name": "<new-slug>", "d1_databases": [{ "binding": "LEADS", "database_name": "leads" }] }`. Envs don't inherit bindings, and without it the form answers with its error message.
3. Create `sites/<new-slug>/` with the images the JSON names, including the square `icon`. Astro resizes them and generates AVIF/WebP versions.
4. Run `$env:SITE = "<new-slug>"; npm run build`.

The content shape for each template is the `*Config` interface in `src/templates/<name>/config.ts`. `astro check` doesn't validate the JSON against it, so copy an existing site's JSON and keep its shape. A missing image or `meta.icon` stops the build with a message naming the file.

### Adult template sections

An adult site lists the sections after its hero in order under `sections`. Each section has a `type`:

- `story`: heading, photo and paragraphs on the dark band. Options: `dropCap`, a `cta` line above the arrow button, and `photo: "right"`.
- `checklist`: heading, photo and checkmark list on the light band. Options: `intro`, and an `aside` (paragraphs beside a second photo).
- `testimonials`: quotes with a name, detail and round photo, on the dark band.
- `statement`: a heading and one paragraph on the `mid` band.
- `video`: a heading and a Vimeo player (`vimeoId`, plus `vimeoHash` for an unlisted video), on the dark band. It loads only when scrolled near, and with Vimeo's do-not-track setting.
- `questionnaire`: where the form goes, on the light band. Its content stays under `questionnaire`. Without this entry, the form comes after the last section.

A section on the same band as the one above it drops its top padding, so the band reads as one block.

In any heading, `*word*` gets the `accent` colour (default `light`), `~words~` switches to the serif face (it can contain `*accent*` words, as in `~*autism*~`), and `\n` is a line break. `hero.headingSerif` and `questionnaire.headingSerif` add a serif line (highlights work there too), `hero.subheading` is optional, `org.phoneLabel` and `org.email` are optional footer lines, and `hero.intro` adds copy with an arrow button over the hero photo. `questionnaire.contact` swaps state for zip (`"location": "zip"`) and adds a preferred-contact-method select (`"askContactMethod": true`). The optional colours `accent` and `mid` default to `light`, and `mid` also colours the about band (default `cream`). `accentOnLight` is the highlight colour on the light band (checklist, form), for when `accent` washes out there; it defaults to `accent`.

### adult-warm

Uses the adult content shape unchanged (its `config.ts` re-exports adult's types, and `form.ts` re-exports adult's fields), so switching a site is one line: `"template": "adult-warm"`. That also makes it easy to A/B the two templates on the same ad traffic. How it reads the same JSON differently:

- The form always comes straight after the hero. A `{ "type": "questionnaire" }` entry in `sections` is skipped.
- Sections alternate between cream and white bands. A closing "See if this study is right for you" panel and the about band come after them.
- `\n` in headings is read as a space (serif headings wrap better on their own), and a lower-case first letter is capitalised. `*word*` is italic in the accent colour, `~words~` is italic, and `headingSerif` becomes an italic second line.
- `loader` is ignored.
- Colours used: `dark` (headings, header, footer), `cream` (page), `ink` (text), and `highlight` (accent, buttons). The logo sits on `dark`, so it must be legible on a dark background.
- On phones, a bar with the CTA and a call button appears at the bottom once the hero and the form are off screen.

### pastel sections

A pastel site lists the sections after its hero in order under `sections`. Each has a `type`, an optional `tone` (the band colour: `pink`, `blue`, `yellow`, `grey` or `paper`, the default) and an optional `id` for in-page links:

- `split`: photo beside a heading, `paragraphs`, `items` (dot list) and a bold `note`, all optional but the heading. `photo: "left" | "right"`. `headingAbove: true` centres the heading over both columns. The band stops short of the photo's outer edge.
- `text`: heading and paragraphs, `align: "center"` optional.
- `areas`: a grid of cards, each a `name` and its `items`, with an optional `intro`.
- `questionnaire`: the form, with its `heading`, `prompt`, `questions` and button labels. A site without one has no form, and its `/api/submit` answers 404.
- `people`: portraits with name, role and bio.
- `testimonials`: quote cards, each with a name, optional role and optional round photo.
- `contact`: photo with the org's phone and email beside it, then address and `hours`. Its anchor is `#contact`.

Other options: `nav` (navbar button) is optional, `hero.cta` is optional and `hero.ctaStyle: "outline"` makes it a white outlined button for a coloured hero. `org.phone` and `org.email` are optional, and `org.social` takes `facebook` and `instagram` links. `thankYou` is only needed with a questionnaire. Colours: `ink` (headings), `text` (body), `accent` (buttons, dots, icons), `hero`, `surface` (navbar and footer), `paper`, and the four tones.

### clinical sections

A clinical site lists the sections after its hero in order under `sections`. Any heading (the hero's too) can take `highlight`, the part of it to underline with a brush stroke, and `highlightColor`: `"accent"` (default) or `"accent2"`. Each section takes an optional `id` for in-page links.

- `features`: centred heading over a row of `items`, each an `icon` (an image in the site folder, SVG is fine), `title`, `text` and optional `href`.
- `split`: heading and `paragraphs` beside a photo (`photo: "left" | "right"`), with an optional smaller `inset` photo overlapping it. `blob: true` draws the soft pink shape behind it, reaching up into the section above.
- `cards`: heading and `paragraphs` on the left, a staggered stack of accent cards (`icon`, `title`, `text`) on the right. The icons sit on the accent colour, so give them their own white tile.
- `contact`: the form (first name, last name, email, phone) with the org's address, phone and email beside it, a `heading`, `prompt` and button labels. Its anchor is `#contact`. A site without one has no form, and its `/api/submit` answers 404.

Other options: `nav` (navbar button), `hero.cta` and `footer.tagline` are optional. `crisis` is a crisis-line sentence shown beside the contact form and in the footer, with any "988" or "911" in it made a tap-to-call link; use it on any mental health site. Colours: `ink` (headings and footer), `text` (body), `accent` (buttons, cards, icons), `accent2` (second underline colour), `blush` (the blob and pale panels) and `paper`.

### Privacy policy

Every site serves `/privacy-policy` from one shared file, `src/legal/privacy-policy.md`, and both templates' footers link to it. Edit that file to change the policy everywhere. (The old per-site `privacyPolicyUrl` setting is gone.)

### Settings every site has (`BaseConfig` in `src/lib/site.ts`)

- `template`: a folder in `src/templates/`.
- `url`: the production domain, e.g. `https://www.baberresearchgroup.com`. Optional, but needed for an absolute `og:image`, the canonical link, the sitemap and structured data.
- `meta`: title and description. `ogImage` is an optional share image in the site folder, resized to a 1200px JPEG. `icon` is **required**: a square image (at least 180px, on a solid background) that becomes the browser-tab icon and the iPhone home-screen icon. The build stops if it's missing. The BRG sites use the BRG emblem, cut from the logo.
- `tracking`: `gtmId`, `gaId` (a Google Analytics 4 ID, for a site that tags GA directly and not through GTM), `facebookDomainVerification`, `klaviyoCompanyId`. Leave any of them out to disable.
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
src/pages/privacy-policy.astro    renders src/legal/privacy-policy.md in @template/Legal.astro
src/pages/api/submit.ts           form endpoint: validates @template/form, saves the lead, Monday.com stub
src/lib/leads.ts                  lead log: saves each submission to the leads D1 database
scripts/export-leads.mjs          npm run leads:export: leads to CSV
src/legal/privacy-policy.md       the privacy policy, shared by every site
src/templates/<name>/
  config.ts                       the template's content type, `site` typed for it
  form.ts                         its form fields (rendered + validated from this list)
  theme.css                       its fonts, heading classes, token overrides
  Layout.astro                    Base + its navbar and footer
  Home.astro, ThankYou.astro      the two pages
  Legal.astro                     title band + prose, for /privacy-policy
  components/, icons/, fonts/
```

`astro.config.mjs` reads `template` from the site JSON and points the `@template` alias at that folder. Only the chosen template's components, CSS and fonts end up in the build.

### Adding a template

Create `src/templates/<name>/` with the same entry points: `Home.astro`, `ThankYou.astro`, `Legal.astro` (takes a `title` and the policy as its slot), `form.ts` (exporting `fields`), plus a `config.ts` that extends `BaseConfig`. Templates don't share components yet. Copy what you need. `tsconfig.json` maps `@template` to `adult` for type-checking only.

## Layout system

Every section uses the same `.container` and `.grid-12`. Spacing comes from tokens in `global.css`, so new components should use these rather than one-off pixel values:

- `--space-1` … `--space-8`: an 8px scale (8, 16, 24, 32, 48, 64, 96, 128).
- `--section-pad`: vertical padding for each section.
- `--stack`: the gap between a section heading and its content.
- `--grid-gap`: the column and row gap.

Below 768px, every child of `.grid-12` spans the full width.

Type uses one fluid scale, and sizes depend only on viewport width:

- `--text-sm`, `--text-base`, `--text-md`, `--text-lg` for body text.
- `--display-sm` through `--display-xl` for headings. Each template's `theme.css` defines the `.display-*` classes and may retune the sizes (children uses a smaller top end).

Use these tokens rather than px or `vh` font sizes.

## Form

Each template's `form.ts` lists its fields: the Yes/No questions from the site JSON plus that template's contact fields. The form renders from that list, and `/api/submit` validates against it.

- adult: questions, then `full_name`, `city`, `state` (or `zip`), the optional `contact_method` select (Phone or Email), `email`, `phone`.
- children: `your_name`, `child_name` (optional), questions, `city`, `zip`, `email`, `phone`.
- pastel: questions, then `first_name`, `last_name`, `city`, `zip`, `email`, `phone`. No fields without a `questionnaire` section.
- clinical: `first_name`, `last_name`, `email`, `phone`. No fields without a `contact` section.
- All send `source` and `board_name`.

How the form behaves:

- `source` comes from the URL: `fbclid` gives "Facebook", `gclid` gives "Google Ads", otherwise the value of `utm_platform`.
- With JS on, the form posts via `fetch`, shows "Please wait...", then goes to `/questionnaire-submitted` (or shows an inline error).
- Without JS, it does a normal POST and the endpoint answers with a 303 redirect.
- `/api/submit` checks the required fields, the email format, the Yes/No values and select options, then saves the lead to the lead log (below). If that fails, the visitor sees the form's error message, never a thank-you for a lost lead.
- It then calls `sendToMonday()`, a **stub**: while `MONDAY_API_TOKEN` is unset or `monday.boardId` starts with `TODO`, it logs the answers (never fields marked `contact`). Once both are set, it throws until the real API call is written. A Monday failure is only logged, since the lead is already saved.
- The token is read with `astro:env/server` (`getSecret`), so it is never bundled into client code. Locally, copy `.dev.vars.example` to `.dev.vars`.

## Leads

Every submission, from every site, is saved to one Cloudflare D1 database named `leads` (binding `LEADS`, code in `src/lib/leads.ts`). One row per lead:

- `id`, `created_at` (UTC), `site` (slug), `board_name`, `source`, `status` (`new`, for a future lead-tracking app)
- `name`, `email`, `phone`, pulled from the contact fields for listing and search
- `answers` and `contact`: JSON of every field as submitted
- `page_url`, `user_agent`, `country`

The table is created on the first submission (`CREATE TABLE IF NOT EXISTS` runs with each insert), and the Deploy workflow creates the database if it's missing, so there's nothing to set up by hand. Change the schema with `ALTER TABLE`, not by editing `SCHEMA`.

To read leads:

- **Dashboard:** Cloudflare → Storage & Databases → D1 → `leads` → Explore data, or run SQL in its Console, e.g. `SELECT created_at, site, name, email, phone FROM leads ORDER BY id DESC LIMIT 50`.
- **CSV:** `npm run leads:export` (all leads), `npm run leads:export -- --site <slug>`, `-- --since 2026-12-01`, or `-- --local` for the dev database. Writes to `exports/`, which is git-ignored. Needs `npx wrangler login` once.

The rows hold names, contact details and health answers. Keep Cloudflare access to people who should see leads, and delete exported CSVs when done.

Locally, `npm run dev` saves to a local copy of the database under `.wrangler/`; nothing reaches the real one.

## What changed from the Webflow exports

- jQuery, webflow.js, Finsweet query-param and Google Optimize are gone. Interactions are CSS plus a few lines of JS.
- Spacing is rebuilt on the shared grid and tokens instead of copying Webflow's pixel fixes.
- adult: contact fields sit in even pairs, and the thank-you page is `noindex` without the other site's meta.
- children: the theme's leftover menu links (Home 1–3, Blog, Vacancy…) and the `/contact` page are dropped. "Contact us" scrolls to the footer contact details. The duplicate hidden Source/BoardName fields are gone. The submit button uses the site's ink colour instead of Webflow's default blue. The pixel-square decorations are drawn in `currentColor`, so they follow the palette. The share image (3.8MB PNG) is served as a resized JPEG.
- pastel: both Webflow sites were built on a spa theme, and its leftovers are dropped: the treatments dropdown and prices, the `/studies/*` and `/treatment/*` pages (theme placeholder text), the newsletter pop-up, and the footer "Learn more" link that pointed Baber at the dermatology site. The research areas are plain cards, not links. Body text is a shade darker than Webflow's #7f7f7f, for contrast.
- clinical (baber-psych): the Webflow site was built on a medical-clinic theme. The `/contact-us` page was theme placeholder text ("Medic 128 Clinic", lorem ipsum) around a contact form, so the form moved onto the home page as the `contact` section and "Get in Touch" links to it. The four feature items linked nowhere; only "Let's Talk" links (to the form). The tooth icon on "Behavior Therapy" (a theme leftover) is replaced. Body text is a shade darker than Webflow's #707070.
- `_source/` holds the fetched original HTML, CSS and assets for reference. It is git-ignored.
