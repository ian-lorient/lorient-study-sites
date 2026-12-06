// Exports leads from the shared "leads" D1 database to a CSV file in exports/.
//
//   npm run leads:export                          every lead
//   npm run leads:export -- --site chicago-slug   one site
//   npm run leads:export -- --since 2026-12-01    leads on or after a date (UTC)
//   npm run leads:export -- --local               the local dev database instead
//
// Needs Wrangler signed in to the Cloudflare account once: `npx wrangler login`.
// The CSV holds names, emails, phones and health answers: exports/ is git-ignored,
// keep the files off shared drives and delete them when done.

import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? undefined : args[i + 1];
};
const site = opt('site');
const since = opt('since');
const local = args.includes('--local');

if (site && !/^[a-z0-9-]+$/.test(site)) throw new Error(`--site must be a slug, got ${site}`);
if (since && !/^\d{4}-\d{2}-\d{2}$/.test(since)) throw new Error(`--since must be YYYY-MM-DD, got ${since}`);

const where = [site && `site = '${site}'`, since && `created_at >= '${since}'`].filter(Boolean);
const sql = `SELECT * FROM leads${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at;`;

// Pass the query as a file: no shell quoting to get wrong on Windows.
const dir = mkdtempSync(join(tmpdir(), 'leads-'));
const sqlFile = join(dir, 'query.sql');
writeFileSync(sqlFile, sql);
// Run the project's own Wrangler with Node directly (no npx, no shell).
const wrangler = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url));
const run = spawnSync(
  process.execPath,
  [wrangler, 'd1', 'execute', 'leads', local ? '--local' : '--remote', '--json', '--file', sqlFile],
  { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
);
rmSync(dir, { recursive: true, force: true });
if (run.status !== 0) {
  process.stderr.write(run.stderr || run.stdout);
  process.exit(run.status ?? 1);
}

const rows = JSON.parse(run.stdout).flatMap((r) => r.results ?? []);
if (!rows.length) {
  console.log('No leads found.');
  process.exit(0);
}

// One column per answer and per extra contact field, across all rows.
const parse = (s) => {
  try {
    return JSON.parse(s ?? '{}');
  } catch {
    return {};
  }
};
const base = ['id', 'created_at', 'site', 'board_name', 'status', 'name', 'email', 'phone', 'source', 'country', 'page_url'];
const answerKeys = new Set();
const contactKeys = new Set();
for (const r of rows) {
  Object.keys(parse(r.answers)).forEach((k) => answerKeys.add(k));
  Object.keys(parse(r.contact))
    .filter((k) => !['email', 'phone'].includes(k))
    .forEach((k) => contactKeys.add(k));
}
const header = [...base, ...[...contactKeys].map((k) => `contact.${k}`), ...[...answerKeys].map((k) => `answer.${k}`)];

const cell = (v) => {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
const lines = [header.map(cell).join(',')];
for (const r of rows) {
  const contact = parse(r.contact);
  const answers = parse(r.answers);
  lines.push(
    [...base.map((k) => r[k]), ...[...contactKeys].map((k) => contact[k]), ...[...answerKeys].map((k) => answers[k])]
      .map(cell)
      .join(','),
  );
}

mkdirSync('exports', { recursive: true });
const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
const file = join('exports', `leads-${site ?? 'all'}-${stamp}.csv`);
// BOM so Excel opens it as UTF-8.
writeFileSync(file, '﻿' + lines.join('\r\n') + '\r\n');
console.log(`${rows.length} lead(s) written to ${file}`);
