// A placeholder logo beside the rival's, judged blind (LEDGER 4nt, 4oa):
// the floor judge's own scale (the points, the 0 to 10 scores, the
// comparison of the contract and its margin) applied to a pair of
// stills. The two are shown in a random order; the seat is the
// creative director's. The logo wins only when code, not the judge,
// finds no point and no summary short of the rival's. Nothing here
// calls a model: the judge is given in.
import { versionOf } from './pair-talk.mjs';
import { clicheRubric } from './logo-ban-cliche.mjs';

/** The points a still logo with a name can be judged on. */
export const LOGO_POINTS = ['type', 'colour', 'layout', 'imagery'];
/** What a brand pack shows that a picture can be judged on. */
export const PACK_POINTS = ['type', 'colour', 'layout', 'imagery',
  'clarity'];
const POINTS = { logo: LOGO_POINTS, pack: PACK_POINTS };
export const ALL_POINTS = ['type', 'colour', 'layout', 'navigation',
  'imagery', 'motion', 'interaction', 'clarity', 'speed', 'phone'];

/** A reason as lines of at most 76 characters. */
export function wrapLines(text, n = 70) {
  const out = [];
  let line = '';
  for (const w of text.trim().split(/\s+/)) {
    const word = w.length > n ? w.slice(0, n) : w;
    if (line !== '' && line.length + 1 + word.length > n) {
      out.push(line); line = word;
    } else line = line === '' ? word : `${line} ${word}`;
  }
  return line === '' ? out : [...out, line];
}

/** The task: two pieces, blind, and the form of the answer. */
export function logoPairTask(files, kind = 'logo') {
  const pts = POINTS[kind];
  const form = [...pts, 'originality'].map((p) => `"${p}": n`).join(', ');
  const what = kind === 'logo'
    ? 'Two placeholder logos, each a mark with a name, shown on a soft '
      + 'grey panel and unlabelled'
    : 'Two brand identity packs, each shown by a few pictures (slides, '
      + 'boards or the first screen of its page) and unlabelled';
  const scale = kind === 'logo'
    ? 'type (the name\'s lettering and how it sits with the mark: '
      + 'spacing, weight, balance), colour (the palette and how it '
      + 'combines), layout (the lockup\'s composition, proportion of mark '
      + 'to name, space), imagery (the craft of the mark: shape, finish, '
      + 'clean edges, how well it reads small)'
    : 'type (the lettering and hierarchy), colour (the palette and how it '
      + 'is used across the pack), layout (composition, space, rhythm), '
      + 'imagery (the craft and finish of the logos and of the applications'
      + ' shown: how real and convincing they look), clarity (how well the '
      + 'pack explains and shows the whole identity: logo suite, colour, '
      + 'type, applications)';
  return [`${what}; you are not told whose either is. Files: A: `
    + `${files.A.join(', ')}. B: ${files.B.join(', ')}. Ignore any cookie `
    + 'notice, menu, button or page furniture: judge only the '
    + `${kind === 'logo' ? 'logo' : 'identity'}.`,
  `Score each from 0 to 10 on: ${scale} and originality (how far it goes `
    + 'beyond what is common). Judge only what you see, and use the whole '
    + 'scale: a good one is 7, an award-winning one 9. Reply with one JSON '
    + `object only: {"A": {${form}, "reason": "one or two sentences"}, `
    + '"B": {...}, "verdict": "one sentence on which is better and why"}.',
  ...(kind === 'logo' ? [clicheRubric()] : [])]
    .join('\n');
}

/** The answer, read; throws on a missing or out-of-range score. */
export function logoPairParse(text, kind = 'logo') {
  const m = /\{[\s\S]*\}/.exec(text);
  if (!m) throw new Error('logo judge: the answer had no scores');
  const j = JSON.parse(m[0]);
  for (const l of ['A', 'B']) {
    for (const p of [...POINTS[kind], 'originality']) {
      const v = j[l]?.[p];
      if (!(typeof v === 'number' && v >= 0 && v <= 10)) {
        throw new Error(`logo judge: ${l}.${p} is missing or not 0 to 10`);
      }
    }
    if (typeof j[l].reason !== 'string' || j[l].reason.trim() === '') {
      throw new Error(`logo judge: ${l} has no reason`);
    }
  }
  if (typeof j.verdict !== 'string' || j.verdict.trim() === '') {
    throw new Error('logo judge: no verdict sentence');
  }
  return j;
}

/** All ten points, null where the piece is not judged on one. */
export const scoresOf = (a, kind = 'logo') => Object.fromEntries(
  ALL_POINTS.map((c) => [c, POINTS[kind].includes(c) ? a[c] : null]));

/** The file's name for the judge: its letter and number, nothing else. */
const blind = (l, i, f) => ({ name: `${l}-view${i + 1}.${f.name.split('.')
  .pop()}`, bytes: f.bytes });

async function ask(d, task, files, kind) {
  const r = await d.judge({ task, files });
  try { return { a: logoPairParse(r.text, kind), r }; } catch (e) {
    const again = await d.judge({ files, task: `${task}\n\nYour last `
      + `answer broke the shape asked for: ${String(e.message)}\nAnswer `
      + 'again with the whole corrected JSON.' });
    return { a: logoPairParse(again.text, kind),
      r: { ...again, costUsd: r.costUsd + again.costUsd } };
  }
}

/** Judges one pair and returns the verdict to file. `d` holds judge,
 * shuffle, now and compare (marketingFloorCompare of the contract). */
export async function logoPairJudge(d, i) {
  const kind = i.kind ?? 'logo';
  const order = d.shuffle(['ours', 'rival']);
  const by = { ours: i.ours, rival: i.theirs };
  const files = { A: by[order[0]].map((f, n) => blind('A', n, f)),
    B: by[order[1]].map((f, n) => blind('B', n, f)) };
  const { a, r } = await ask(d, logoPairTask({
    A: files.A.map((f) => f.name), B: files.B.map((f) => f.name) }, kind),
  [...files.A, ...files.B], kind);
  const at = (who) => a[order[0] === who ? 'A' : 'B'];
  const o = scoresOf(at('ours'), kind), t = scoresOf(at('rival'), kind);
  const c = d.compare(o, [t], { ours: at('ours').originality,
    floor: [at('rival').originality] });
  return { version: versionOf(...by.ours.map((f) => f.bytes)),
    kind, logo: i.logo, row: i.row, round: i.round, rival: i.rival,
    judge: r.model, costUsd: r.costUsd, shown: order, ours: o,
    rivalScores: t, oursOriginality: at('ours').originality,
    rivalOriginality: at('rival').originality, oursOverall: c.oursOverall,
    falls: c.falls, outcome: c.falls.length === 0 ? 'win' : 'lose',
    reasons: { ours: wrapLines(at('ours').reason.slice(0, 700)),
      rival: wrapLines(at('rival').reason.slice(0, 700)),
      verdict: wrapLines(a.verdict.slice(0, 700)) }, at: d.now() };
}
