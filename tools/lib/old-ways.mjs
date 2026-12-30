// The old ways the owner's orders replaced (LEDGER 5dr): one row or more
// an order in org/old-ways.json, searched over every tracked file. A row
// searches here (words, paths), names the test that already does, says
// why its order removed nothing, or is open until a date (`open`) while
// the work that removes its things is not joined.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../..');
export const DATA = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/old-ways.json'), 'utf8'));

const MEDIA = new RegExp('\\.(png|jpe?g|webp|avif|gif|ico|mp4|webm|mov|m4s'
  + '|mp3|wav|m4a|woff2?|ttf|otf|glb|hdr|bin|pdf|zip|gz)$', 'i');

/** The text on one line, with the line each character came from: prose
 * wraps and a string is added up over lines, and neither hides a phrase. */
export function flatten(text) {
  let flat = '';
  const starts = [];
  for (const [i, raw] of text.split('\n').entries()) {
    let line = raw.trim().replace(/^(\/\/|\*|#(?= )|>)\s*/, '');
    const added = /^\+\s*["'`]/.test(line) && /["'`]$/.test(flat);
    if (added) {
      flat = flat.slice(0, -1);
      line = line.replace(/^\+\s*["'`]/, '');
    } else if (flat) flat += ' ';
    starts.push([flat.length, i + 1]);
    flat += line;
  }
  return { flat, lineAt: (at) => starts.findLast(([s]) => s <= at)[1] };
}

/** A long string is kept in the data as its pieces. */
export const str = (v) => [v].flat().join('');

const compiled = (list) => (list ?? [])
  .map((s) => new RegExp(str(s), 'gi'));

export function compile(row) {
  return { ...row, wordsRe: compiled(row.words),
    pathsRe: compiled(row.paths), onlyRe: compiled(row.only) };
}

const matches = (re, text) => { re.lastIndex = 0; return re.exec(text); };
const under = (file, prefix) => (prefix.endsWith('/')
  ? file.startsWith(prefix) : file === prefix);

/** A file every row passes over: what is kept by its nature. */
export const kept = (file, groups = DATA.kept) => Object.values(groups)
  .some((g) => g.places.some((p) => under(file, p)));

const allowed = (row, file, line) => (row.keep ?? []).some(([at, , piece]) =>
  under(file, str(at))
  && (!piece || line.includes(str(piece))));

/** What one file holds of one row: [{ file, at, hit }]. */
export function rowHits(row, file, text) {
  const only = row.onlyRe.length
    && !row.onlyRe.some((re) => matches(re, file));
  if (only) return [];
  const out = row.pathsRe.some((re) => matches(re, file))
    && !allowed(row, file, file) ? [{ file, at: 0, hit: file }] : [];
  if (!row.wordsRe.length) return out;
  const { flat, lineAt } = flatten(text);
  const lines = text.split('\n');
  for (const re of row.wordsRe) {
    for (const m of flat.matchAll(re)) {
      const at = lineAt(m.index);
      const line = lines.slice(at - 1, at + 1).join(' ');
      if (!allowed(row, file, line)) out.push({ file, at, hit: m[0] });
    }
  }
  return out;
}

export const tracked = (root = ROOT) => execFileSync('git',
  ['ls-files', '-z'], { cwd: root, maxBuffer: 1 << 28 })
  .toString().split('\0').filter(Boolean);

const textOf = (root, file) => {
  const at = path.join(root, file);
  if (MEDIA.test(file) || !fs.existsSync(at)) return '';
  if (!fs.statSync(at).isFile()) return '';
  return fs.readFileSync(at, 'utf8');
};

/** { row id: hits } over the whole tree, each file read once. */
export function treeHits(rows, root = ROOT) {
  const own = rows.filter((r) => r.words || r.paths).map(compile);
  const out = Object.fromEntries(own.map((r) => [r.id, []]));
  for (const file of tracked(root)) {
    if (kept(file) || !fs.existsSync(path.join(root, file))) continue;
    const text = textOf(root, file);
    for (const row of own) out[row.id].push(...rowHits(row, file, text));
  }
  return out;
}

/** The orders of the ledger from `first` on: ids of the same length sort
 * as the ledger numbers them. */
export function ordersFrom(ledger, first) {
  const ids = [...ledger.matchAll(/^- \*\*(\d[a-z]{2})\*\*/gm)]
    .map((m) => m[1]);
  return ids.filter((i) => i >= first);
}

export const unrowed = (orders, rows) => orders.filter((o) =>
  !rows.some((r) => r.order === o));

/** A row that waits for a task is due once the file that records it
 * marks the task done. */
export function due(row, root = ROOT) {
  if (!row.waits) return true;
  const at = path.join(root, str(row.waits.file));
  return fs.existsSync(at)
    && new RegExp(str(row.waits.done)).test(fs.readFileSync(at, 'utf8'));
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** An open order: dated, said in words, and red the day after. */
function openFaults(row, today) {
  if (!row.open) return [];
  const { due: by, words } = row.open;
  const out = row.words || row.paths || row.held || row.nothing
    ? ['open, yet searched'] : [];
  if (!DAY.test(by ?? '')) out.push('open with no date');
  else if (by < today) out.push(`open until ${by}, which has passed`);
  if (!str(words ?? '').trim()) out.push('open with no words');
  return out;
}

/** Why a row's search is not there to be run. */
export function rowFaults(row, root = ROOT,
  today = new Date().toISOString().slice(0, 10)) {
  const own = row.words || row.paths;
  const held = due(row, root) ? (row.held ?? []).map(str) : [];
  // an order that removed nothing says why, and searches for nothing
  const out = own || row.held?.length || row.nothing || row.open
    ? [] : ['no search'];
  out.push(...openFaults(row, today));
  if (row.nothing && (own || row.held)) out.push('nothing, yet searched');
  if (own && !row.plant) out.push('no planted line');
  for (const test of held) {
    if (!fs.existsSync(path.join(root, test))) {
      out.push(`${test} is not there`);
    }
  }
  if (!row.order || !row.old) out.push('no order or no old way');
  for (const [at, why] of row.keep ?? []) {
    if (!why) out.push(`keep ${at} has no reason`);
  }
  return out.map((f) => `${row.id}: ${f}`);
}
