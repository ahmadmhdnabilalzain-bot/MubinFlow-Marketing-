// Logo gate: the clichés (LEDGER 4ta; owner items 1 to 25 and 44). A
// cheap pre-check over the tags each library mark carries, and the
// rubric text the held judges read. A banned tag is refused unless
// the route's sector is the named exception (items 9, 14, 44); the
// route records the sector (ruling 8).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;

/** The vocabulary: { tag: { ban, except? } } from org/logo-bans.json. */
export const vocabulary = (root = ROOT) => JSON.parse(fs.readFileSync(
  path.join(root, 'org/logo-bans.json'), 'utf8')).tags;

/** Item 1 to 25 and 44: refuse a banned tag unless the sector is the
 * named exception. `mark`: { id, tags }; `route`: { sector }. */
export function clicheFaults(mark, route = {}, vocab = vocabulary()) {
  const out = [];
  for (const tag of mark.tags ?? []) {
    const v = vocab[tag];
    if (!v) continue;
    if (v.except?.includes(route.sector)) continue;
    out.push(fault(v.ban, `tag-${tag}`, `${mark.id ?? 'mark'} is tagged `
      + `"${tag}"${v.except ? ` (allowed only for ${v.except.join(', ')}; `
      + `the route's sector is ${route.sector ?? 'not recorded'})` : ''}`));
  }
  return out;
}

/** The tags of the vocabulary that no ban item lists as exempt for
 * `sector`: what a sector may not carry. */
export const bannedFor = (sector, vocab = vocabulary()) =>
  Object.keys(vocab).filter((t) => !vocab[t].except?.includes(sector));

/** Items 1 to 25 as written in the standard (number, text). */
export function clicheItems(root = ROOT) {
  const t = fs.readFileSync(path.join(root,
    'docs/standards/logo-bans.md'), 'utf8').split('\n');
  const start = t.findIndex((l) => /^1\. Never use the "AI Sparkle"/.test(l));
  const end = t.findIndex((l) => /^2\. Geometry, Form/.test(l));
  const items = [];
  for (const l of t.slice(start, end)) {
    const m = /^(\d+)\.\s+(.*)$/.exec(l);
    if (m) items.push({ n: +m[1], text: m[2] });
    else if (items.length && l.trim()) items[items.length - 1].text +=
      ` ${l.trim()}`;
  }
  return items;
}

/** The rubric a judge reads: the 25 clichés, one line each, with the
 * instruction to name every number the logo commits. */
export function clicheRubric(root = ROOT) {
  return ['Cliché ban (LEDGER 4ta). A logo that commits any of these '
    + 'fails; name each number it commits in your reason:',
  ...clicheItems(root).map((i) => `${i.n}. ${i.text}`)].join('\n');
}

/** Ruling 8: the client's sector is recorded on the route (it is the
 * sheet's `sector`). The exceptions of items 9, 14 and 44 are these
 * sector names; any other sector has none. */
export const EXCEPTION_SECTORS = ['security-hardware', 'eco-hardware',
  'outdoor-hardware', 'artisanal-craft'];

/** A route with no sector is refused: an exception is never assumed. */
export function routeSectorFaults(route) {
  return String(route?.sector ?? '').trim() ? [] : [fault(9,
    'sector-missing', 'the route does not record the client\'s sector '
    + '(ruling 8)')];
}

/** The marks of a list that carry no banned tag for this sector. */
export const cleanMarks = (marks, sector, vocab = vocabulary()) =>
  marks.filter((m) => clicheFaults(m, { sector }, vocab).length === 0);
