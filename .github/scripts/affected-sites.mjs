// Decides which sites a push needs to deploy. Used by .github/workflows/deploy.yml.
//
//   node .github/scripts/affected-sites.mjs <base-sha> <head-sha>   sites the changes affect
//   node .github/scripts/affected-sites.mjs all                     every site
//   node .github/scripts/affected-sites.mjs <slug>                  one site
//
// Rules for each changed file:
//   sites/<slug>.json, sites/<slug>/...   that site
//   src/templates/<name>/...              every site using that template (or one that
//                                         builds on it, see TEMPLATE_DEPS)
//   wrangler.jsonc                        the sites whose "env" entry changed; a change
//                                         anywhere else in the file means every site
//   README.md, docs/, scripts/, .github/, .gitignore, ...  nothing (see IGNORED)
//   anything else (src/, config, deps)    every site
//
// Prints a JSON array of slugs, and writes `sites=<array>` to $GITHUB_OUTPUT when set.

import { execFileSync } from 'node:child_process';
import { appendFileSync, readdirSync, readFileSync } from 'node:fs';

// Templates that import from another template's folder: a change there affects them too.
const TEMPLATE_DEPS = { 'adult-warm': ['adult'] };

const IGNORED =[/^README\.md$/, /^docs\//, /^scripts\//, /^\.github\//, /^\.gitignore$/, /^\.dev\.vars\.example$/, /^\.vscode\//];

const sites = Object.fromEntries(
  readdirSync('sites')
    .filter((f) => f.endsWith('.json'))
    .map((f) => [f.slice(0, -5), JSON.parse(readFileSync(`sites/${f}`, 'utf8')).template]),
);
const all = Object.keys(sites).sort();

// wrangler.jsonc at a commit, parsed. Only whole-line // comments are stripped,
// so a comment after a value makes this fail (and the caller deploy everything).
function readWrangler(sha) {
  try {
    const text = execFileSync('git', ['show', `${sha}:wrangler.jsonc`], { encoding: 'utf8' });
    return JSON.parse(text.replace(/^\s*\/\/.*$/gm, ''));
  } catch {
    return null;
  }
}

// Slugs whose env entry was added, removed or changed. null when anything outside
// "env" changed too (or the file can't be read), which affects every site.
function wranglerEnvChanges(base, head) {
  const a = readWrangler(base);
  const b = readWrangler(head);
  if (!a || !b) return null;
  const { env: envA = {}, ...restA } = a;
  const { env: envB = {}, ...restB } = b;
  if (JSON.stringify(restA) !== JSON.stringify(restB)) return null;
  const slugs = new Set([...Object.keys(envA), ...Object.keys(envB)]);
  return [...slugs].filter((s) => JSON.stringify(envA[s]) !== JSON.stringify(envB[s]));
}

function affected(base, head) {
  // A new branch or a rewritten history has no usable base: deploy everything.
  if (!base || /^0+$/.test(base)) return all;
  let files;
  try {
    files = execFileSync('git', ['diff', '--name-only', base, head], { encoding: 'utf8' }).split('\n').filter(Boolean);
  } catch {
    return all;
  }
  const out = new Set();
  for (const file of files) {
    if (IGNORED.some((re) => re.test(file))) continue;
    const site = file.match(/^sites\/([^/]+?)(?:\.json$|\/)/);
    if (site) {
      if (sites[site[1]]) out.add(site[1]); // a deleted site has nothing to deploy
      continue;
    }
    if (file === 'wrangler.jsonc') {
      const changed = wranglerEnvChanges(base, head);
      if (!changed) return all;
      changed.filter((slug) => sites[slug]).forEach((slug) => out.add(slug));
      continue;
    }
    const template = file.match(/^src\/templates\/([^/]+)\//);
    if (template) {
      for (const [slug, t] of Object.entries(sites)) {
        if (t === template[1] || TEMPLATE_DEPS[t]?.includes(template[1])) out.add(slug);
      }
      continue;
    }
    return all; // shared code or config
  }
  return [...out].sort();
}

const [arg, head] = process.argv.slice(2);
let result;
if (head) result = affected(arg, head);
else if (!arg || arg === 'all') result = all;
else if (sites[arg]) result = [arg];
else {
  console.error(`Unknown site "${arg}". Sites: ${all.join(', ')}`);
  process.exit(1);
}

const json = JSON.stringify(result);
console.log(json);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `sites=${json}\n`);
