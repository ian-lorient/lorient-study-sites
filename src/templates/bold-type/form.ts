import { yesNo, type FormField } from '../../lib/form';
import { site, fillTemplate } from './config';

/** Yes/No questions from the site JSON, then the contact fields. */
export const fields: FormField[] = [
  ...site.questionnaire.questions.map((q) => yesNo(q, fillTemplate)),
  { name: 'full_name', label: 'Full Name', type: 'text', required: true, contact: true, autocomplete: 'name' },
  { name: 'city', label: 'City', type: 'text', required: true, contact: true, autocomplete: 'address-level2' },
  { name: 'state', label: 'State', type: 'text', required: true, contact: true, autocomplete: 'address-level1' },
  { name: 'email', label: 'Email', type: 'email', required: true, contact: true, autocomplete: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, contact: true, autocomplete: 'tel' },
];
