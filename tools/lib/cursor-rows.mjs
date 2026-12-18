// The catalogue rows of the cursor-library unit (LEDGER 4oa): a row
// moves from gap to ours only with a winning verdict of its family's
// pair, named in the row; otherwise it stays a gap that says where it
// stands. Pure functions; tools/cursors-rows.mjs writes the files.
import { flat } from './horizonx-catalogue.mjs';
import { countingVerdicts, VOID_PREFIX, voidHistory } from
  './verdict-void.mjs';

export const UNIT = 'cursor-library';
export const VERDICT_FILE = 'org/cursor-verdicts.json';
const PKG = 'packages/cursor-library';

/** The cursor a row is about: the last piece of its address. */
export const slugOf = (row) => flat(row.url).split('/').pop();

/** The verdict that stands for a pair's cursor: its latest win, else
 * its latest round, among those that count (LEDGER 4op); null when it
 * was never judged or only judged before the cut. */
export function latest(verdicts, cursor) {
  const mine = countingVerdicts(verdicts.verdicts)
    .filter((v) => v.effect === cursor).sort((a, b) => b.round - a.round);
  return mine.find((v) => v.outcome === 'win') ?? mine[0] ?? null;
}

/** The latest round of a pair's cursor whatever its date: the one a
 * row says is void (LEDGER 4op) when none counts; null if none. */
export function latestAny(verdicts, cursor) {
  const mine = verdicts.verdicts.filter((v) => v.effect === cursor)
    .sort((a, b) => b.round - a.round);
  return mine.find((v) => v.outcome === 'win') ?? mine[0] ?? null;
}

/** Words wrapped into lines of at most `n` characters. */
export function wrap(s, n = 70) {
  const out = [];
  let line = '';
  for (const w of s.split(' ')) {
    if (line && line.length + 1 + w.length > n) { out.push(line); line = w; }
    else line = line ? `${line} ${w}` : w;
  }
  return line ? [...out, line] : out;
}

const score = (v) => `ours ${v.oursOverall} (originality `
  + `${v.oursOriginality}) against ${v.rivalOriginality} originality`;

/** The row after the verdict: ours with its verdict named, or a gap
 * that records the scores and the next change. `files` are the cursor's
 * own files. Returns a new row. */
export function settle(row, { rep, verdict, files, next, voided }) {
  const r = structuredClone(row);
  if (verdict?.outcome === 'win') {
    delete r.gap;
    r.ours = files;
    r.verdict = { file: VERDICT_FILE, effect: rep, round: verdict.round };
    return r;
  }
  delete r.ours; delete r.verdict;
  const gone = !verdict && voided
    ? `${VOID_PREFIX} the earlier judging is void (${voidHistory(voided)}); `
      + 'history only. ' : '';
  const state = gone + (verdict
    ? `Not judged (4oj) further. Built in ${PKG}; judged vs HorizonX ${rep}, `
      + `round `
      + `${verdict.round}: lost, ${score(verdict)}; falls: `
      + `${verdict.falls.map((f) => `${f.criterion} ${f.ours}<${f.floor}`)
        .join(', ') || 'none'}. Next: ${next}`
    : `Not judged (4oj). Built in ${PKG}; HorizonX ${rep}. `
      + `Next: ${next}`);
  r.gap = { reason: wrap(state), unit: UNIT,
    ...(row.gap?.history ? { history: row.gap.history } : {}) };
  return r;
}
