/**
 * Lead log: every form submission is saved to the shared `leads` D1 database
 * (binding LEADS, set per site in wrangler.jsonc). It is the record of truth until
 * a lead-tracking app reads from the same table.
 *
 * The table is created on first use (CREATE TABLE IF NOT EXISTS runs in the same
 * batch as the insert), so a fresh database needs no migration step. To change the
 * schema later, add columns with ALTER TABLE rather than editing SCHEMA in place.
 */
import { env } from 'cloudflare:workers';

/** The slice of the D1 API used here (no @cloudflare/workers-types in this repo). */
interface D1Statement {
  bind(...values: unknown[]): D1Statement;
}
export interface D1Database {
  prepare(sql: string): D1Statement;
  batch(statements: D1Statement[]): Promise<unknown[]>;
}

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    site TEXT NOT NULL,          -- site slug, e.g. janssen-adult-mdd
    board_name TEXT,             -- hidden board_name field (Monday board / client)
    source TEXT,                 -- hidden source field (ad click IDs, referrer)
    name TEXT,                   -- from the contact fields, for listing and search
    email TEXT,
    phone TEXT,
    answers TEXT NOT NULL,       -- JSON: question name -> "Yes" | "No" | "" (and other non-contact fields)
    contact TEXT NOT NULL,       -- JSON: every contact field as submitted
    page_url TEXT,               -- Referer of the submission
    user_agent TEXT,
    country TEXT,                -- Cloudflare's country code for the visitor
    status TEXT NOT NULL DEFAULT 'new'  -- for a future lead-tracking app
  )`,
  `CREATE INDEX IF NOT EXISTS leads_site_created ON leads (site, created_at)`,
];

export interface Lead {
  site: string;
  boardName: string;
  source: string;
  answers: Record<string, string>;
  contact: Record<string, string>;
  pageUrl: string;
  userAgent: string;
  country: string;
}

/** The name, whichever contact fields a template uses (full_name, your_name, first/last). */
export function leadName(contact: Record<string, string>): string {
  const joined = [contact.first_name, contact.last_name].filter(Boolean).join(' ');
  return contact.full_name || contact.your_name || joined;
}

/** Saves one lead. Throws if the database is missing or the write fails. */
export async function saveLead(lead: Lead): Promise<void> {
  const db = env.LEADS;
  if (!db) throw new Error('No LEADS D1 binding: add it to this site’s env in wrangler.jsonc');

  const insert = db
    .prepare(
      `INSERT INTO leads (site, board_name, source, name, email, phone, answers, contact, page_url, user_agent, country)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      lead.site,
      lead.boardName,
      lead.source,
      leadName(lead.contact),
      lead.contact.email ?? '',
      lead.contact.phone ?? '',
      JSON.stringify(lead.answers),
      JSON.stringify(lead.contact),
      lead.pageUrl,
      lead.userAgent,
      lead.country,
    );

  await db.batch([...SCHEMA.map((sql) => db.prepare(sql)), insert]);
}
