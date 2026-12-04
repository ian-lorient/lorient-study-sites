/**
 * Form field definitions. Each template exports `fields: FormField[]` from
 * src/templates/<name>/form.ts. The template's form renders them and
 * /api/submit validates against the same list, so the two can't drift.
 */
export interface FormField {
  /** Form field name, snake_case. Sent to the API and on to Monday.com. */
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'yes-no';
  required: boolean;
  /** Personal details. Never logged. */
  contact?: boolean;
  autocomplete?: string;
  /** Small italic note under the field. */
  note?: string;
}

/** A Yes/No question as written in a site JSON. */
export interface YesNoQuestion {
  name: string;
  /** Question text. `{location}` is replaced with study.location. */
  label: string;
  note?: string;
  /** Defaults to false. */
  required?: boolean;
}

export const yesNo = (q: YesNoQuestion, fill: (s: string) => string = (s) => s): FormField => ({
  name: q.name,
  label: fill(q.label),
  type: 'yes-no',
  required: q.required ?? false,
  note: q.note,
});
