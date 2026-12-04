import type { ImageMetadata } from 'astro';

export interface YesNoQuestion {
  /** Form field name, snake_case. Sent to the API and on to Monday.com. */
  name: string;
  /** Question text. `{location}` is replaced with study.location. */
  label: string;
  /** Small italic note under the options. */
  note?: string;
}

export interface SiteConfig {
  slug: string;
  lang: string;
  meta: { title: string; description: string };
  tracking: { gtmId?: string; facebookDomainVerification?: string[] };
  /** Each key becomes a CSS custom property: `footerAccent` -> `--c-footer-accent`. */
  colors: {
    dark: string; // hero, about, thank-you, submit button
    light: string; // eligibility + form band, hero highlight + button, loader
    cream: string; // text on dark, about-org band
    ink: string; // body text
    highlight: string; // circle button
    footer: string;
    footerAccent: string;
  };
  org: {
    name: string;
    logo: string;
    logoAlt: string;
    address: string[];
    phoneLabel: string;
    phone: string;
    privacyPolicyUrl: string | null;
    social: { network: 'twitter' | 'facebook' | 'instagram'; url: string }[];
  };
  study: { location: string };
  loader: boolean;
  hero: {
    headingLead: string;
    headingHighlight: string;
    subheading: string;
    ctaLabel: string;
    backgroundImage: string;
  };
  aboutStudy: { heading: string; image: string; imageAlt: string; paragraphs: string[] };
  eligibility: { heading: string; image: string; imageAlt: string; intro: string; benefits: string[] };
  questionnaire: {
    headingLines: string[];
    questions: YesNoQuestion[];
    submitLabel: string;
    submittingLabel: string;
    errorMessage: string;
    /** Sent as the hidden BoardName field. */
    boardName: string;
  };
  aboutOrg: {
    heading: string;
    /** Trusted HTML (authored in this repo), rendered with set:html. */
    paragraphsHtml: string[];
  };
  thankYou: {
    title: string;
    image: string;
    message: string;
    /** Defaults to org.phone. Only set if the thank-you page needs a different number. */
    phone?: string;
  };
  monday: { boardId: string };
}

const configs = import.meta.glob<SiteConfig>('/sites/*.json', { eager: true, import: 'default' });
const images = import.meta.glob<ImageMetadata>('/sites/*/*.{jpg,jpeg,png,webp,avif,svg}', { import: 'default' });

const slug = import.meta.env.SITE_SLUG;
const found = configs[`/sites/${slug}.json`];
if (!found) throw new Error(`Unknown SITE "${slug}". Add sites/${slug}.json.`);

export const site: SiteConfig = found;

/** Load an image from sites/<slug>/ by file name, for astro:assets. */
export async function siteImage(file: string): Promise<ImageMetadata> {
  const load = images[`/sites/${site.slug}/${file}`];
  if (!load) throw new Error(`Image "${file}" not found in sites/${site.slug}/`);
  return load();
}

export const fillTemplate = (text: string) => text.replaceAll('{location}', site.study.location);

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** Contact fields shared by every study form. */
export const contactFields = [
  { name: 'full_name', label: 'Full Name', type: 'text', autocomplete: 'name' },
  { name: 'city', label: 'City', type: 'text', autocomplete: 'address-level2' },
  { name: 'state', label: 'State', type: 'text', autocomplete: 'address-level1' },
  { name: 'email', label: 'Email', type: 'email', autocomplete: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' },
] as const;
