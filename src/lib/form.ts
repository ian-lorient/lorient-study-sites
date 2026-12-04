/**
 * Form field definitions. Each template exports `fields: FormField[]` from
 * src/templates/<name>/form.ts. The template's form renders them and
 * /api/submit validates against the same list, so the two can't drift.
 */
export interface FormField {
  /** Form field name, snake_case. Sent to the API and on to Monday.com. */
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'yes-no' | 'select';
  required: boolean;
  /** Choices for type 'select'. The API rejects anything else. */
  options?: string[];
  /** Personal details. Never logged. */
  contact?: boolean;
  autocomplete?: string;
  /** Plain text under the label, e.g. what counts as a treatment. */
  hint?: string;
  /** Small italic note under the field. */
  note?: string;
}

/** A Yes/No question as written in a site JSON. */
export interface YesNoQuestion {
  name: string;
  /** Question text. `{location}` is replaced with study.location. */
  label: string;
  hint?: string;
  note?: string;
  /** Defaults to false. */
  required?: boolean;
}

export const yesNo = (q: YesNoQuestion, fill: (s: string) => string = (s) => s): FormField => ({
  name: q.name,
  label: fill(q.label),
  type: 'yes-no',
  required: q.required ?? false,
  hint: q.hint,
  note: q.note,
});
