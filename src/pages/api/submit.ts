import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { baseSite as site } from '../../lib/site';
import { saveLead } from '../../lib/leads';
// The same field list the template's form renders.
import { fields } from '@template/form';

// Rendered on demand (the rest of the site is static), so the token never
// reaches the browser.
export const prerender = false;

const THANK_YOU = '/questionnaire-submitted';

export interface Submission {
  answers: Record<string, string>; // non-personal fields, e.g. question name -> "Yes" | "No" | ""
  contact: Record<string, string>; // personal fields (FormField.contact)
  source: string;
  boardName: string;
}

export const POST: APIRoute = async ({ request, redirect }) => {
  // A site with no form (e.g. an organisation page with no form) takes no submissions.
  if (!fields.length) return new Response('Not found', { status: 404 });

  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const fail = (status: number, error: string) =>
    wantsJson ? Response.json({ ok: false, error }, { status }) : redirect('/?error=1#questionnaire', 303);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, 'Invalid form data');
  }

  const text = (key: string) => String(form.get(key) ?? '').trim().slice(0, 256);
  const values = Object.fromEntries(fields.map((f) => [f.name, text(f.name)]));

  const missing = fields.filter((f) => f.required && !values[f.name]).map((f) => f.name);
  if (missing.length) return fail(422, `Missing: ${missing.join(', ')}`);

  for (const f of fields) {
    const v = values[f.name];
    if (f.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) return fail(422, `Invalid ${f.name}`);
    if (f.type === 'yes-no' && v && v !== 'Yes' && v !== 'No') return fail(422, `Invalid ${f.name}`);
    if (f.type === 'select' && v && !f.options?.includes(v)) return fail(422, `Invalid ${f.name}`);
  }

  const submission: Submission = {
    answers: Object.fromEntries(fields.filter((f) => !f.contact).map((f) => [f.name, values[f.name]])),
    contact: Object.fromEntries(fields.filter((f) => f.contact).map((f) => [f.name, values[f.name]])),
    source: text('source'),
    boardName: text('board_name') || site.monday.boardName,
  };

  // The lead log is the record of truth: if it can't be saved, the visitor sees the
  // form's error message rather than a thank-you for a lead that went nowhere.
  try {
    await saveLead({
      site: import.meta.env.SITE_SLUG,
      boardName: submission.boardName,
      source: submission.source,
      answers: submission.answers,
      contact: submission.contact,
      pageUrl: (request.headers.get('referer') ?? '').slice(0, 512),
      userAgent: (request.headers.get('user-agent') ?? '').slice(0, 512),
      country: request.headers.get('cf-ipcountry') ?? '',
    });
  } catch (err) {
    console.error('[submit] Could not save lead', err);
    return fail(502, 'Could not save submission');
  }

  // Monday.com is extra: the lead is already saved, so a failure here is only logged.
  try {
    await sendToMonday(submission);
  } catch (err) {
    console.error('[submit] Monday.com post failed (lead is saved in D1)', err);
  }

  return wantsJson ? Response.json({ ok: true, redirect: THANK_YOU }) : redirect(THANK_YOU, 303);
};

/**
 * TODO: post to Monday.com. Not implemented yet.
 *
 * Sketch:
 *   POST https://api.monday.com/v2
 *   Authorization: <MONDAY_API_TOKEN>
 *   mutation create_item(board_id: site.monday.boardId, item_name: <name field>,
 *                        column_values: JSON.stringify({ ...mapped columns }))
 *
 * The column ID mapping per board should live in sites/<slug>.json under `monday`.
 */
async function sendToMonday(submission: Submission): Promise<void> {
  const token = getSecret('MONDAY_API_TOKEN');
  const boardId = site.monday.boardId;

  if (!token || boardId.startsWith('TODO')) {
    // Stub mode: accept the lead so the flow can be tested end to end.
    console.info('[submit] Monday.com not configured; submission received (stub):', {
      boardId,
      boardName: submission.boardName,
      source: submission.source,
      answers: submission.answers,
      // Contact details are deliberately not logged.
    });
    return;
  }

  throw new Error('Monday.com integration not implemented yet');
}
