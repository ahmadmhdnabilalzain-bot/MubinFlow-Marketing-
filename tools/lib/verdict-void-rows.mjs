// The void of old verdicts in the catalogue rows (LEDGER 4op). A row
// that names a verdict, or carries a judged score in its gap reason,
// rests on that verdict. If none of the verdicts it rests on counts
// (verdictCounts), the row is a gap whose reason starts with "not
// judged (4op):", and the old verdict is history only (gap.history).
import fs from 'node:fs';
import path from 'node:path';
import {
  isVoidMarked, verdictCounts, voidReason,
} from './verdict-void.mjs';

export const UNIT_OF = { shader: 'shader-editor', texture:
  'image-effect-editor', cursor: 'cursor-library', mockup:
  'mockup-studio', 'agent-interface': 'w-hx-mcp-server' };
const VERDICT_FILE = /\/(?:scene-)?verdicts(?:-packs)?\/[^/]+\.json$/;
/** The words of a gap reason that carry a judged score. */
const SCORE_TEXT = new RegExp('(?<!not )\\bjudged (lose|win|vs|blind|round'
  + '|beside|against)\\b|earlier verdicts|is judged beside|\\bfalls?:'
  + '|\\bours \\d|lost[:,]', 'i');
/** A long string stored as pieces joins with no space. */
const flat = (x) => (Array.isArray(x) ? x.join('') : String(x ?? ''));
const text = (x) => (Array.isArray(x) ? x.join(' ') : String(x ?? ''));

/** The verdicts a row names: a `verdict` key, a `gap.verdict`, and the
 * verdict files among its held files. Strings or {file, effect, round}. */
export function namedVerdicts(row) {
  const out = [];
  for (const p of [row.verdict, row.gap?.verdict]) {
    if (p) out.push(typeof p === 'string' || Array.isArray(p) ? flat(p) : p);
  }
  for (const f of (row.ours ?? []).map(flat)) {
    if (VERDICT_FILE.test(f)) out.push(f);
  }
  return out;
}

/** What a named verdict says, read from its file: {at, outcome, round,
 * oursOverall}; null when the file or the entry is missing. */
export function readNamed(root, ptr) {
  const file = typeof ptr === 'string' ? ptr : ptr.file;
  const abs = path.join(root, file);
  if (!fs.existsSync(abs)) return null;
  const j = JSON.parse(fs.readFileSync(abs, 'utf8'));
  const pick = (v) => ({ at: v.at ?? v.date, outcome: v.outcome,
    round: v.round, oursOverall: v.oursOverall });
  if (typeof ptr !== 'string') {
    const v = (j.verdicts ?? []).find((x) => x.effect === ptr.effect
      && x.round === ptr.round);
    return v ? pick(v) : null;
  }
  const last = Array.isArray(j.rounds) ? j.rounds.at(-1) : null;
  return pick(last ? { ...last, at: last.at ?? j.date } : j);
}

/** Whether a row rests on a verdict and none of them counts. */
export function restsOnVoid(root, row) {
  const named = namedVerdicts(row);
  const scored = SCORE_TEXT.test(text(row.gap?.reason));
  if (named.length === 0 && !scored) return false;
  return !named.some((p) => verdictCounts(readNamed(root, p)));
}

/** The row after the void: a gap that says so, the verdict named only
 * as history. Idempotent; a row that does not rest on a void verdict
 * is returned as it is. */
export function voidRow(root, row) {
  if (!restsOnVoid(root, row)) return row;
  const files = (row.ours ?? []).map(flat).filter((f) =>
    VERDICT_FILE.test(f));
  if (isVoidMarked(row.gap?.reason) && !row.verdict
    && !row.gap?.verdict && row.gap?.unit && files.length === 0
    && !(row.family === 'cursor' && row.ours)) return row;
  const r = structuredClone(row);
  // A cursor row is ours only with a win that counts (4oa, 4op).
  if (r.family === 'cursor') delete r.ours;
  const named = namedVerdicts(row);
  const first = named.length ? readNamed(root, named[0]) : null;
  if (files.length > 0) {
    r.ours = r.ours.filter((f) => !files.includes(flat(f)));
    if (r.ours.length === 0) delete r.ours;
  }
  const history = [...new Set([...(row.gap?.history ?? []), ...files,
    ...[row.verdict, row.gap?.verdict].filter(Boolean)
      .map((p) => (typeof p === 'string' || Array.isArray(p) ? flat(p)
        : `${p.file}#${p.effect}-r${p.round}`))])];
  const gap = { ...r.gap };
  delete gap.verdict;
  delete r.verdict;
  gap.reason = voidReason(first, gap.reason ?? []);
  const mcp = named.some((p) => flat(p).startsWith('lab/w-gap-mcp/'));
  gap.unit = gap.unit ?? (mcp ? 'w-hx-mcp-server' : UNIT_OF[r.family]);
  if (history.length > 0) gap.history = history;
  r.gap = gap;
  return r;
}

/** Why a row stands on a verdict that does not count; []. */
export function voidProblems(root, id, row, part = '') {
  const bad = [];
  const live = namedVerdicts(row).some((p) => verdictCounts(readNamed(
    root, p)));
  if (part.startsWith('d') && row.ours?.length > 0 && !row.gap && !live) {
    bad.push(`${id}: ours with no verdict that counts (4op)`);
  }
  if (restsOnVoid(root, row)) {
    if (!row.gap) bad.push(`${id}: ours on a verdict made before the `
      + 'cut or undated (4op)');
    else if (!isVoidMarked(row.gap.reason)) bad.push(`${id}: gap rests on `
      + 'a void verdict and does not say "not judged (4op):"');
    if (row.verdict) bad.push(`${id}: verdict key names a void verdict`);
    if (row.gap?.verdict) bad.push(`${id}: gap.verdict names a void `
      + 'verdict; move it to gap.history');
  }
  return bad;
}
