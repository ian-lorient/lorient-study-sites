import type { ImageMetadata } from 'astro';

/**
 * Settings every site has, whatever its template. Each template extends this
 * with its own content shape in src/templates/<name>/config.ts.
 */
export interface BaseConfig {
  slug: string;
  /** Folder name in src/templates/. Picked up by astro.config.mjs. */
  template: string;
  /** Production URL, e.g. "https://example.com". Needed for an absolute og:image. */
  url?: string;
  lang: string;
  meta: {
    title: string;
    description: string;
    /** Share image, a file in sites/<slug>/. Resized to 1200px wide JPEG. */
    ogImage?: string;
    /**
     * Required. Square image in sites/<slug>/, at least 180px, on a solid background
     * (iOS shows transparency as black). Becomes the browser-tab and home-screen icons.
     */
    icon: string;
  };
  tracking: {
    gtmId?: string;
    /** Google Analytics 4 measurement ID (G-...), for a site not using GTM. */
    gaId?: string;
    facebookDomainVerification?: string[];
    klaviyoCompanyId?: string;
  };
  /** Each key becomes a CSS custom property: `footerAccent` -> `--c-footer-accent`. */
  colors: Record<string, string>;
  monday: {
    boardId: string;
    /** Sent as the hidden board_name form field. */
    boardName: string;
  };
}

const configs = import.meta.glob<BaseConfig>('/sites/*.json', { eager: true, import: 'default' });
const images = import.meta.glob<ImageMetadata>('/sites/*/*.{jpg,jpeg,png,webp,avif,svg}', { import: 'default' });

const slug = import.meta.env.SITE_SLUG;
const found = configs[`/sites/${slug}.json`];
if (!found) throw new Error(`Unknown SITE "${slug}". Add sites/${slug}.json.`);
// The JSON isn't type-checked, so check required settings here.
if (!found.meta?.icon) {
  throw new Error(`sites/${slug}.json: set meta.icon to a square image in sites/${slug}/ (the tab and home-screen icon).`);
}

/** The site being built. Templates re-export it with their own type. */
export const baseSite: BaseConfig = found;

/** Load an image from sites/<slug>/ by file name, for astro:assets. */
export async function siteImage(file: string): Promise<ImageMetadata> {
  const load = images[`/sites/${baseSite.slug}/${file}`];
  if (!load) throw new Error(`Image "${file}" not found in sites/${baseSite.slug}/`);
  return load();
}

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
