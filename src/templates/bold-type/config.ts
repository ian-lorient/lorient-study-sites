import { baseSite, type BaseConfig } from '../../lib/site';
import type { YesNoQuestion } from '../../lib/form';

/** Content shape for sites using the bold-type template. */
export interface BoldTypeConfig extends BaseConfig {
  template: 'bold-type';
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

export const site = baseSite as BoldTypeConfig;

export const fillTemplate = (text: string) => text.replaceAll('{location}', site.study.location);
