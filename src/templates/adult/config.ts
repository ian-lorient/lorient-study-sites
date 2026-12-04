import { baseSite, type BaseConfig } from '../../lib/site';
import type { YesNoQuestion } from '../../lib/form';

/** Content shape for sites using the adult template. */
export interface AdultConfig extends BaseConfig {
  template: 'adult';
  colors: {
    dark: string; // hero, story + testimonial bands, thank-you, submit button
    light: string; // checklist + form band, hero button, loader
    cream: string; // text on dark, about-org band (when there's no mid)
    ink: string; // body text
    highlight: string; // circle button, drop caps
    footer: string;
    footerAccent: string;
    accent?: string; // highlighted heading words (*like this*). Defaults to light.
    accentOnLight?: string; // highlighted words on the light band (checklist, form). Defaults to accent.
    mid?: string; // statement + about-org bands. Defaults to light / cream.
  };
  org: {
    name: string;
    logo: string;
    logoAlt: string;
    address: string[];
    /** Small line above the phone number, e.g. "Call or Text". */
    phoneLabel?: string;
    phone: string;
    email?: string;
    social: { network: 'twitter' | 'facebook' | 'instagram'; url: string }[];
  };
  study: { location: string };
  loader: boolean;
  hero: {
    /** Headings mark highlighted words with *asterisks*; \n is a line break. */
    heading: string;
    /** Continues the heading in the serif face. May use *highlights* too. */
    headingSerif?: string;
    subheading?: string;
    ctaLabel: string;
    backgroundImage: string;
    /** Copy on the hero photo, below the button, with a circle button. */
    intro?: string[];
  };
  /**
   * Rendered in order after the hero. Place the form with { "type": "questionnaire" };
   * without one, it comes after the last section.
   */
  sections: Section[];
  questionnaire: {
    heading: string;
    headingSerif?: string;
    /** Line under the heading, before the form. */
    prompt?: string;
    questions: YesNoQuestion[];
    /** Contact fields after the questions. Defaults to state, no contact method. */
    contact?: { location?: 'state' | 'zip'; askContactMethod?: boolean };
    submitLabel: string;
    submittingLabel: string;
    errorMessage: string;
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
}

interface Photo {
  image: string;
  imageAlt: string;
}

/** Photo + paragraphs, dark band. */
export interface StorySection extends Photo {
  type: 'story';
  heading: string;
  paragraphs: string[];
  /** Large serif first letter. */
  dropCap?: boolean;
  /** Line above the circle button. */
  cta?: string;
  /** Defaults to left. */
  photo?: 'left' | 'right';
}

/** Photo + checkmark list, light band. Followed by the questionnaire's band. */
export interface ChecklistSection extends Photo {
  type: 'checklist';
  heading: string;
  intro?: string;
  items: string[];
  /** A second row: paragraphs beside another photo. */
  aside?: Photo & { paragraphs: string[] };
}

/** Quotes from people, dark band. */
export interface TestimonialsSection {
  type: 'testimonials';
  heading: string;
  quotes: (Photo & { quote: string; name: string; detail: string })[];
}

/** Heading + one paragraph, mid band. */
export interface StatementSection {
  type: 'statement';
  heading: string;
  text: string;
}

/** Heading + embedded Vimeo video, dark band. */
export interface VideoSection {
  type: 'video';
  heading: string;
  /** The number in vimeo.com/<id>. */
  vimeoId: string;
  /** The h= value of an unlisted video's link, if it has one. */
  vimeoHash?: string;
  /** Accessible name for the player. */
  title: string;
}

/** Where the questionnaire goes, light band. Its content is under `questionnaire`. */
export interface QuestionnaireSection {
  type: 'questionnaire';
}

export type Section =
  | StorySection
  | ChecklistSection
  | TestimonialsSection
  | StatementSection
  | VideoSection
  | QuestionnaireSection;

export const site = baseSite as AdultConfig;

export const fillTemplate = (text: string) => text.replaceAll('{location}', site.study.location);
