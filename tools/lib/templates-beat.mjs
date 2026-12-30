// The template beat check's pure parts (LEDGER 4oa, 4nt): the question
// put to the judge, the answer read, the comparison, the filing. No
// model is called here; tools/templates-beat.mjs does that.
import { aloneOf, unlabelled }
  from './strict-answer.mjs';
export const CRITERIA = ['layout', 'type', 'colour', 'finish', 'phone',
  'originality'];

/** The question: two unlabelled pieces, each as a desktop still and a
 * phone still (`files` has the names by letter). */
export function beatTask(files) {
  const form = CRITERIA.map((c) => `"${c}": n`).join(', ');
  return [
    'Two web pieces, unlabelled; you are not told whose either is. '
    + 'Each comes as a desktop still (first screen) and a phone still. '
    + `Files: A: ${files.A.join(', ')}. B: ${files.B.join(', ')}.`,
    'Score each from 0 to 10 on: layout (composition, hierarchy, '
    + 'space), type (choice, scale, rhythm, readability), colour (the '
    + 'palette and how it combines), finish (polish, detail, no '
    + 'defects), phone (how well the phone still works as a design, '
    + 'not just a shrunk page) and originality (how far it goes beyond '
    + 'what is common). Judge only what you see, and use the whole '
    + 'scale: a good piece is 7, an award-winning one 9. Reply with one '
    + `JSON object only: {"A": {${form}, "reason": "one or two `
    + 'sentences"}, "B": {...}, "verdict": "one sentence on which is '
    + 'better and why"}.'].join('\n');
}

const inRange = (n) => typeof n === 'number' && n >= 0 && n <= 10;

/** The answer, read; throws on a missing or out-of-range score. */
export function beatParse(text) {
  const m = aloneOf(unlabelled(text));
  if (!m) throw new Error('the judge gave no JSON');
  const a = m;
  for (const side of ['A', 'B']) {
    for (const c of CRITERIA) {
      if (!inRange(a?.[side]?.[c])) {
        throw new Error(`score ${side}.${c} missing or out of range`);
      }
    }
    if (typeof a[side].reason !== 'string') {
      throw new Error(`reason ${side} missing`);
    }
  }
  if (typeof a.verdict !== 'string') throw new Error('verdict missing');
  return a;
}

/** Ours falls on a criterion where it scores below theirs. A win is no
 * fall at all. */
export function beatCompare(ours, theirs) {
  const falls = CRITERIA.filter((c) => ours[c] < theirs[c]).map((c) => ({
    criterion: c, ours: ours[c], rival: theirs[c] }));
  const mean = (s) => Math.round(CRITERIA.reduce((x, c) => x + s[c], 0)
    / CRITERIA.length * 10) / 10;
  return { falls, oursOverall: mean(ours), rivalOverall: mean(theirs),
    outcome: falls.length === 0 ? 'win' : 'lose' };
}

/** Wrapped to lines of at most `n` characters. */
export function wrapLines(text, n = 70) {
  const out = []; let line = '';
  for (const w of String(text).split(/\s+/).filter(Boolean)) {
    if (line && `${line} ${w}`.length > n) { out.push(line); line = w; }
    else line = line ? `${line} ${w}` : w;
  }
  if (line) out.push(line);
  return out;
}

export function readVerdicts(text) {
  return text ? JSON.parse(text)
    : { ledger: ['4oa', '4nt'], verdicts: [] };
}

/** Files a verdict: replaces the same template, rival and round. */
export function fileVerdict(rec, v) {
  const same = (x) => x.template === v.template
    && x.rival.slug === v.rival.slug && x.round === v.round;
  const at = rec.verdicts.findIndex(same);
  if (at >= 0) rec.verdicts[at] = v; else rec.verdicts.push(v);
  rec.verdicts.sort((a, b) => a.template.localeCompare(b.template)
    || a.rival.slug.localeCompare(b.rival.slug) || a.round - b.round);
  return rec;
}

/** The record of a pair: the scores in our order, never the judge's. */
export function beatVerdict({ pair, round, order, answer, model, costUsd,
  now }) {
  const side = (who) => answer[order[0] === who ? 'A' : 'B'];
  const pick = (s) => Object.fromEntries(CRITERIA.map((c) => [c, s[c]]));
  const o = pick(side('ours')); const r = pick(side('rival'));
  return { template: pair.template, round, rival: pair.rival,
    judge: model, costUsd, shown: order, ours: o, rivalScores: r,
    ...beatCompare(o, r),
    reasons: { ours: wrapLines(side('ours').reason),
      rival: wrapLines(side('rival').reason),
      verdict: wrapLines(answer.verdict) },
    at: now() };
}
