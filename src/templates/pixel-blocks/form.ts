import { yesNo, type FormField } from '../../lib/form';
import { site, fillTemplate } from './config';

/** Parent and child names, the Yes/No questions from the site JSON, then contact details. */
export const fields: FormField[] = [
  { name: 'your_name', label: 'Your Name', type: 'text', required: true, contact: true, autocomplete: 'name' },
  { name: 'child_name', label: "Child's Name", type: 'text', required: false, contact: true, autocomplete: 'off' },
  ...site.questionnaire.questions.map((q) => yesNo(q, fillTemplate)),
  { name: 'city', label: 'City', type: 'text', required: true, contact: true, autocomplete: 'address-level2' },
  { name: 'zip', label: 'Zip Code', type: 'text', required: true, contact: true, autocomplete: 'postal-code' },
  { name: 'email', label: 'Email', type: 'email', required: true, contact: true, autocomplete: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, contact: true, autocomplete: 'tel' },
];
