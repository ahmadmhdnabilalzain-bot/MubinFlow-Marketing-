// The void of old verdicts (LEDGER 4op): the owner ruled that every
// judging score made before the cut is invalid. A verdict counts only
// if it carries a date (`at`) on or after the cut; an undated verdict
// does not count. Every place that turns a verdict into a result asks
// here. Same rule as the contract's `marketingVerdictCounts`; a test
// holds the two together. Nothing here judges.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unsettled } from './talk-state.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
export const VOID = JSON.parse(fs.readFileSync(path.join(root,
  'org/verdict-void.json'), 'utf8'));

/** The cut as a time in milliseconds. */
export const VOID_BEFORE_MS = Date.parse(VOID.before);

/** Whether a verdict counts: it carries a date on or after the cut. */
export const verdictCounts = (v) => {
  // a pass does not count while its judge's talk with the maker is open,
  // or ruled and not acted on
  if (v?.talk !== undefined && unsettled(v.talk)
    && (v.outcome === 'pass' || v.outcome === 'win')) return false;
  const t = typeof v?.at === 'string' ? Date.parse(v.at) : NaN;
  return Number.isFinite(t) && t >= VOID_BEFORE_MS;
};

/** The verdicts that count, in their order. */
export const countingVerdicts = (list) => (Array.isArray(list) ? list
  : []).filter((v) => verdictCounts(v));

/** The words a row's gap reason starts with once its verdict is void. */
export const VOID_PREFIX = 'not judged (4op):';

/** Whether a gap reason already says it is void (4op). */
export const isVoidMarked = (reason) => String(Array.isArray(reason)
  ? reason[0] : reason).trim().toLowerCase().startsWith(VOID_PREFIX);

/** A void verdict as one line of history: what it said, for the record
 * only. `v` may be a verdict or a round of one. */
export const voidHistory = (v) => `${v?.outcome ?? 'unknown'}`
  + `${v?.round === undefined ? '' : `, round ${v.round}`}`
  + `${v?.oursOverall === undefined ? '' : `, ours ${v.oursOverall}`}`
  + `${typeof v?.at === 'string' ? `, made ${v.at.slice(0, 10)}` : ''}`;

/** Words wrapped into lines of at most `n` characters. */
export function wrapLines(s, n = 66) {
  const out = [];
  let line = '';
  for (const w of String(s).split(/\s+/).filter(Boolean)) {
    if (line && line.length + 1 + w.length > n) { out.push(line); line = w; }
    else line = line ? `${line} ${w}` : w;
  }
  return line ? [...out, line] : out;
}

/** The reason of a row whose verdict is void: the 4op words first, the
 * old verdict as history, then what the row said before (as history). */
export function voidReason(v, before = []) {
  const old = Array.isArray(before) ? before : [String(before)];
  if (isVoidMarked(old)) return old;
  const head = wrapLines(`${VOID_PREFIX} the earlier judging is void `
    + `(${v ? voidHistory(v) : 'no verdict kept'}); history only.`);
  return [...head, ...old.filter((l) => String(l).trim())];
}
