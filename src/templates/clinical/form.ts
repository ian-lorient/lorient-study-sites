import type { FormField } from '../../lib/form';
import { contact } from './config';

/** The contact form's fields. A site without a contact section has no form, so no fields. */
export const fields: FormField[] = contact
  ? [
      { name: 'first_name', label: 'First Name', type: 'text', required: true, contact: true, autocomplete: 'given-name' },
      { name: 'last_name', label: 'Last Name', type: 'text', required: true, contact: true, autocomplete: 'family-name' },
      { name: 'email', label: 'Email', type: 'email', required: true, contact: true, autocomplete: 'email' },
      { name: 'phone', label: 'Phone', type: 'tel', required: true, contact: true, autocomplete: 'tel' },
    ]
  : [];
