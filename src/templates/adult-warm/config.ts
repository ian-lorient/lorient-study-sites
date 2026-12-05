import { baseSite } from '../../lib/site';
import type { AdultConfig } from '../adult/config';

/*
  adult-warm reads exactly the same site JSON as the adult template, so a site can
  switch between them by changing "template". The types are adult's on purpose:
  add a field there and both templates see it.

  Differences in how this template uses that content:
    - The form always comes straight after the hero; a { "type": "questionnaire" }
      entry in `sections` is skipped.
    - `loader` is ignored (no intro animation).
    - Headings wrap naturally: \n is read as a space.
    - Colours used: dark, cream, ink, highlight. The rest are adult-only.
*/
export type {
  Section,
  StorySection,
  ChecklistSection,
  TestimonialsSection,
  StatementSection,
  VideoSection,
} from '../adult/config';

export interface AdultWarmConfig extends Omit<AdultConfig, 'template'> {
  template: string;
}

export const site = baseSite as AdultWarmConfig;

export const fillTemplate = (text: string) => text.replaceAll('{location}', site.study.location);
