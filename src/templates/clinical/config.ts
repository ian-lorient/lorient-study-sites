import { baseSite, type BaseConfig } from '../../lib/site';
import type { YesNoQuestion } from '../../lib/form';

/*
  clinical: a research-site page built from a list of `sections`, so one template
  covers both an organisation page (about, research areas, contact) and a study
  page (questionnaire, investigator, testimonials). Pastel bands, photos that
  slide out from behind a coloured panel, and a hero with a wave along the bottom.
*/

interface Photo {
  /** File in sites/<slug>/. */
  image: string;
  imageAlt: string;
}

/** Background band for a section. Each name is a colour in `colors`. */
export type Tone = 'pink' | 'blue' | 'yellow' | 'grey' | 'paper';

export interface ClinicalConfig extends BaseConfig {
  template: 'clinical';
  colors: {
    ink: string; // headings
    text: string; // body copy
    accent: string; // buttons, bullets, icons
    hero: string; // hero background
    surface: string; // navbar and footer
    paper: string; // page background
    pink: string; // tones: a section's band colour; the photo panel is a shade darker
    blue: string;
    yellow: string;
    grey: string;
  };
  org: {
    name: string;
    logo: string;
    logoAlt: string;
    address: string[];
    /** Shown in the footer, contact section and thank-you page when set. */
    phone?: string;
    email?: string;
    /** Footer links, e.g. { "facebook": "https://..." }. */
    social?: { facebook?: string; instagram?: string };
  };
  study?: { location: string };
  /** Button at the right of the navbar. Leave out for a logo-only bar. */
  nav?: { ctaLabel: string; ctaHref: string };
  hero: Photo & {
    heading: string;
    paragraphs: string[];
    cta?: { label: string; href: string };
    /** "outline" for a white outlined button, e.g. on a coloured hero. Default "solid". */
    ctaStyle?: 'solid' | 'outline';
  };
  sections: Section[];
  /** Thank-you page after the questionnaire. Only sites with a questionnaire need it. */
  thankYou?: Photo & {
    /** Browser tab title. */
    title: string;
    heading: string;
    message: string;
    /** Defaults to org.phone. */
    phone?: string;
    ctaLabel: string;
  };
}

/** Photo beside text. The band runs behind the text and stops short of the photo's outer edge. */
export interface SplitSection extends Photo {
  type: 'split';
  tone?: Tone;
  /** Anchor for links, e.g. "about" for #about. */
  id?: string;
  heading: string;
  /** Put the heading centred above both columns instead of beside the photo. */
  headingAbove?: boolean;
  paragraphs?: string[];
  items?: string[];
  /** Bold line under the list. */
  note?: string;
  photo: 'left' | 'right';
}

/** Heading and paragraphs, no photo. */
export interface TextSection {
  type: 'text';
  tone?: Tone;
  id?: string;
  heading: string;
  paragraphs: string[];
  align?: 'left' | 'center';
}

/** Grid of research areas, each with the conditions under it. */
export interface AreasSection {
  type: 'areas';
  tone?: Tone;
  id?: string;
  heading: string;
  intro?: string;
  areas: { name: string; items: string[] }[];
}

export interface QuestionnaireSection {
  type: 'questionnaire';
  tone?: Tone;
  heading: string;
  prompt: string;
  questions: YesNoQuestion[];
  submitLabel: string;
  submittingLabel: string;
  errorMessage: string;
}

export interface PeopleSection {
  type: 'people';
  tone?: Tone;
  id?: string;
  heading: string;
  people: (Photo & { name: string; role: string; bio: string })[];
}

export interface TestimonialsSection {
  type: 'testimonials';
  tone?: Tone;
  eyebrow?: string;
  heading: string;
  items: { name: string; role?: string; quote: string; image?: string }[];
}

/** Photo with phone and email beside it, then address and opening hours. Uses org details. */
export interface ContactSection extends Photo {
  type: 'contact';
  tone?: Tone;
  eyebrow: string;
  phoneLabel?: string;
  hours?: { label: string; lines: string[] }[];
}

export type Section =
  | SplitSection
  | TextSection
  | AreasSection
  | QuestionnaireSection
  | PeopleSection
  | TestimonialsSection
  | ContactSection;

export const site = baseSite as ClinicalConfig;

export const questionnaire = site.sections.find((s): s is QuestionnaireSection => s.type === 'questionnaire');

export const fillTemplate = (text: string) => text.replaceAll('{location}', site.study?.location ?? '');

/** CSS background for a section's tone. */
export const toneVar = (tone: Tone = 'paper') => `var(--c-${tone})`;
