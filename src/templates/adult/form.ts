import { yesNo, type FormField } from '../../lib/form';
import { site, fillTemplate } from './config';

const { location = 'state', askContactMethod = false } = site.questionnaire.contact ?? {};

/** Yes/No questions from the site JSON, then the contact fields. */
export const fields: FormField[] = [
  ...site.questionnaire.questions.map((q) => yesNo(q, fillTemplate)),
  { name: 'full_name', label: 'Full Name', type: 'text', required: true, contact: true, autocomplete: 'name' },
  { name: 'city', label: 'City', type: 'text', required: true, contact: true, autocomplete: 'address-level2' },
  location === 'zip'
    ? { name: 'zip', label: 'Zip Code', type: 'text', required: true, contact: true, autocomplete: 'postal-code' }
    : { name: 'state', label: 'State', type: 'text', required: true, contact: true, autocomplete: 'address-level1' },
  ...(askContactMethod
    ? [{ name: 'contact_method', label: 'Preferred Contact Method', type: 'select', required: false, options: ['Phone', 'Email'] } satisfies FormField]
    : []),
  { name: 'email', label: 'Email', type: 'email', required: true, contact: true, autocomplete: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, contact: true, autocomplete: 'tel' },
];
