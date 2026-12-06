import { yesNo, type FormField } from '../../lib/form';
import { questionnaire, fillTemplate } from './config';

/**
 * The Yes/No questions from the questionnaire section, then contact details.
 * A site without a questionnaire section has no form, so no fields.
 */
export const fields: FormField[] = questionnaire
  ? [
      ...questionnaire.questions.map((q) => yesNo(q, fillTemplate)),
      { name: 'first_name', label: 'First Name', type: 'text', required: true, contact: true, autocomplete: 'given-name' },
      { name: 'last_name', label: 'Last Name', type: 'text', required: true, contact: true, autocomplete: 'family-name' },
      { name: 'city', label: 'City', type: 'text', required: true, contact: true, autocomplete: 'address-level2' },
      { name: 'zip', label: 'Zip Code', type: 'text', required: true, contact: true, autocomplete: 'postal-code' },
      { name: 'email', label: 'Email', type: 'email', required: true, contact: true, autocomplete: 'email' },
      { name: 'phone', label: 'Phone', type: 'tel', required: true, contact: true, autocomplete: 'tel' },
    ]
  : [];
