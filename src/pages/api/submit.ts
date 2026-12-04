import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { site, contactFields } from '../../lib/site';

// Rendered on demand (the rest of the site is static), so the token never
// reaches the browser.
export const prerender = false;

const THANK_YOU = '/questionnaire-submitted';

export interface Submission {
  answers: Record<string, string>; // question name -> "Yes" | "No" | ""
  contact: Record<string, string>; // full_name, city, state, email, phone
  source: string;
  boardName: string;
}

export const POST: APIRoute = async ({ request, redirect }) => {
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

  const submission: Submission = {
    answers: Object.fromEntries(site.questionnaire.questions.map((q) => [q.name, text(q.name)])),
    contact: Object.fromEntries(contactFields.map((f) => [f.name, text(f.name)])),
    source: text('source'),
    boardName: text('board_name') || site.questionnaire.boardName,
  };

  const missing = contactFields.filter((f) => !submission.contact[f.name]).map((f) => f.name);
  if (missing.length) return fail(422, `Missing: ${missing.join(', ')}`);
  if (!/^\S+@\S+\.\S+$/.test(submission.contact.email)) return fail(422, 'Invalid email');

  try {
    await sendToMonday(submission);
  } catch (err) {
    console.error('[submit] Monday.com post failed', err);
    return fail(502, 'Could not save submission');
  }

  return wantsJson ? Response.json({ ok: true, redirect: THANK_YOU }) : redirect(THANK_YOU, 303);
};

/**
 * TODO: post to Monday.com. Not implemented yet.
 *
 * Sketch:
 *   POST https://api.monday.com/v2
 *   Authorization: <MONDAY_API_TOKEN>
 *   mutation create_item(board_id: site.monday.boardId, item_name: contact.full_name,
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
