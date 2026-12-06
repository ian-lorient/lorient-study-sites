import { baseSite, type BaseConfig } from '../../lib/site';
import type { YesNoQuestion } from '../../lib/form';

interface Photo {
  /** File in sites/<slug>/. */
  image: string;
  imageAlt: string;
}

/** Content shape for sites using the children template. */
export interface ChildrenConfig extends BaseConfig {
  template: 'children';
  colors: {
    ink: string; // text, buttons, footer background
    warm: string; // hero band
    cool: string; // questionnaire band
    surface: string; // light buttons (nav)
    paper: string; // page background, pixel-block decorations
  };
  org: {
    name: string;
    logo: string;
    logoAlt: string;
    address: string[];
    phone: string;
    email: string;
  };
  study: { location: string };
  nav: { ctaLabel: string; ctaHref: string };
  hero: Photo & {
    heading: string;
    /** "compact": smaller heading and less space above and below, for a long heading. Defaults to "default". */
    size?: 'default' | 'compact';
    /** Bold line under the heading, before the paragraphs. */
    subheading?: string;
    paragraphs: string[];
    ctaLabel: string;
  };
  lookingFor: Photo & {
    heading: string;
    /** Small bold line above the list, e.g. "Your child may be eligible if they:". */
    intro?: string;
    items: string[];
    note?: string;
  };
  benefits: Photo & { heading: string; items: string[] };
  questionnaire: {
    /** Shown bold above the form. */
    intro: string;
    prompt: string;
    questions: YesNoQuestion[];
    submitLabel: string;
    submittingLabel: string;
    errorMessage: string;
  };
  aboutOrg: { heading: string; paragraphs: string[] };
  thankYou: Photo & {
    /** Browser tab title. */
    title: string;
    heading: string;
    message: string;
    /** Defaults to org.phone. */
    phone?: string;
    ctaLabel: string;
  };
}

export const site = baseSite as ChildrenConfig;

export const fillTemplate = (text: string) => text.replaceAll('{location}', site.study.location);
