import { baseSite, type BaseConfig } from '../../lib/site';

/*
  clinical: a practice (clinic) site built from a list of `sections`. Bold Poppins
  headings with a brush-stroke underline on one word, rounded photos, teal cards,
  a soft pink blob behind some sections, and a contact form for new patients.
*/

interface Photo {
  /** File in sites/<slug>/. */
  image: string;
  imageAlt: string;
}

/** Which colour a heading's brush underline uses. */
export type Mark = 'accent' | 'accent2';

/** A heading with one word or phrase underlined by a brush stroke. */
export interface Heading {
  heading: string;
  /** Part of `heading` to underline, e.g. "health". Leave out for no underline. */
  highlight?: string;
  /** Default "accent". */
  highlightColor?: Mark;
}

export interface ClinicalConfig extends BaseConfig {
  template: 'clinical';
  colors: {
    ink: string; // headings, footer background
    text: string; // body copy
    accent: string; // buttons, cards, icons, hero underline
    accent2: string; // second underline colour
    blush: string; // the soft blob and pale panels
    paper: string; // page background
  };
  org: {
    name: string;
    logo: string;
    logoAlt: string;
    address: string[];
    phone?: string;
    email?: string;
    /** Footer links, e.g. { "facebook": "https://..." }. */
    social?: { facebook?: string; instagram?: string };
  };
  /** Button at the right of the navbar. Leave out for a logo-only bar. */
  nav?: { ctaLabel: string; ctaHref: string };
  hero: Photo &
    Heading & {
      paragraphs: string[];
      cta?: { label: string; href: string };
    };
  sections: Section[];
  /**
   * Crisis line, shown beside the contact form and in the footer. "988" and "911"
   * in it become tap-to-call links. Recommended on any mental health site.
   */
  crisis?: string;
  footer?: {
    /** Line under the footer logo. */
    tagline?: string;
  };
  /** Thank-you page after the contact form. */
  thankYou?: Photo & {
    /** Browser tab title. */
    title: string;
    heading: string;
    message: string;
    ctaLabel: string;
  };
}

/** Centred heading over a row of icon features (icon, title, line of text). */
export interface FeaturesSection extends Heading {
  type: 'features';
  id?: string;
  items: { icon: string; title: string; text: string; href?: string }[];
}

/** Text beside a photo, with an optional second photo overlapping it. */
export interface SplitSection extends Heading {
  type: 'split';
  id?: string;
  paragraphs: string[];
  photo: 'left' | 'right';
  image: string;
  imageAlt: string;
  /** Smaller photo overlapping the main one's lower corner. */
  inset?: Photo;
  /** Draw the soft pink blob behind this section (it reaches up into the one above). */
  blob?: boolean;
}

/** Text on the left, a staggered stack of accent cards (icon, title, text) on the right. */
export interface CardsSection extends Heading {
  type: 'cards';
  id?: string;
  paragraphs: string[];
  items: { icon: string; title: string; text: string }[];
}

/** Contact form, with the practice's address and phone beside it. Anchor: #contact. */
export interface ContactSection extends Heading {
  type: 'contact';
  prompt: string;
  submitLabel: string;
  submittingLabel: string;
  errorMessage: string;
}

export type Section = FeaturesSection | SplitSection | CardsSection | ContactSection;

export const site = baseSite as ClinicalConfig;

export const contact = site.sections.find((s): s is ContactSection => s.type === 'contact');
