// The words of a concept preview's verdict, and the row and loop record
// that say how the concept stands.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { keptPaid } from './needed-file.mjs';

/** What each row cost to learn: its calls and its best image. */
export const DETAIL = new WeakMap();

/** The floor verdict's fall-shorts and unmet marks, in plain words,
 * the biggest fall first. */
export function plainOf(v) {
  const gap = (f) => (f.floor ?? 0) - (f.ours ?? 0);
  const falls = [...(v.falls ?? [])].sort((a, b) => gap(b) - gap(a))
    .map((f) => `it fell short of the reference list on ${f.criterion} `
      + `(ours ${f.ours}, the floor ${f.floor})`);
  const skin = (v.reskin ?? []).map((r) => `it is a re-skin of ${r.url}: `
    + `${r.reason}`);
  const off = (v.matches ?? []).filter((x) => !x.met).map((x) => `it does `
    + `not match its concept on ${x.point}${x.note ? ` (${x.note})` : ''}`);
  const all = [...falls, ...skin, ...off];
  return all.length > 0 ? all : [`the floor gate's outcome was ${
    v.outcome}`];
}

/** What the writer is told after a fail: every reason, in plain words
 * (never the verdict's own JSON). */
export const fixOf = (v) => plainOf(v).map((x) => `The last `
  + `image went back: ${x}.`);

/** How near a verdict is to passing: 100 is a pass. */
export function scoreOf(v) {
  if (v.outcome === 'pass') return 100;
  const gaps = (v.falls ?? []).reduce((a, f) => a + Math.max(0,
    (f.floor ?? 0) - (f.ours ?? 0)), 0);
  const off = (v.matches ?? []).filter((x) => !x.met).length;
  return Math.max(0, 100 - 5 * gaps - 20 * (v.reskin ?? []).length
    - 10 * off);
}

/** Under judgeBy owner the round ends at the picture: no judge seat, no
 * floor judge is called (LEDGER 4xe). */
const HARD = ['prompt gate: no Arabic letters, no "AI" word, no claim, '
  + 'palette named, signed-brief facts held, length within the limit: '
  + 'no fault'];

const rel = (i, p) => `docs/${path.relative(i.docs, p)}`;

/** The loop record of one concept's preview (4ty): its rounds are the
 * steps repeated, the writer is the draft, the creative director's
 * judge the review (held under 4ts), the rewrite with the verdict's
 * reasons the adjust, the passed picture the final. */
function loopOf(c, i, k, s) {
  const png = path.join(k.dir, 'preview.png');
  const seen = k.verdicts.length > 0;
  const step = (name, status) => ({ name, status });
  // the paid picture: only one that is not there is absent
  const shown = s.passed ? keptPaid(png, 'preview picture',
    { dir: k.dir }) : null;
  return { version: 1, job: `${i.job}:${c.id}`, kind: 'picture',
    service: 'website', pool: { segments: i.pool ?? [] },
    steps: [step('pool', 'done'), step('draft', k.calls.writer || seen
      ? 'done' : 'held'), step('review', seen ? 'done' : 'held'),
    step('adjust', k.round > 1 ? 'done' : seen ? 'none-needed'
      : 'held'), step('final', s.passed ? 'done' : 'held')],
    draftModel: i.model, reviewModel: 'creative-director',
    adjustments: k.verdicts.slice(0, -1).map((v) => ({ what: 'rewrite the '
      + 'prompt', where: `round ${v.round}`, rule: 'the verdict',
      outcome: 'applied' })),
    status: s.passed ? 'final' : 'held',
    ...(shown ? { finalHash: crypto.createHash('sha256').update(shown)
      .digest('hex') } : {}) };
}

/** The record row of one concept: how it stands. */
export function rowOf(c, i, k, s) {
  const has = (f) => fs.existsSync(path.join(k.dir, f));
  const row = { concept: c.id, headline: c.headline,
    ...(s.passed || s.owner ? { image: rel(i, path.join(k.dir,
      'preview.png')) } : {}),
    ...(has('prompt.txt') ? { prompt: rel(i, path.join(k.dir,
      'prompt.txt')) } : {}),
    ...(has('verdict.json') ? { verdict: rel(i, path.join(k.dir,
      'verdict.json')) } : {}),
    ...(s.owner ? { hardChecks: HARD } : {}),
    outcome: s.passed ? 'passed' : s.owner ? 'awaiting-owner' : 'held',
    reasons: s.reasons ?? [],
    rounds: Math.max(1, k.round), costUsd: Number(k.cost.toFixed(4)) };
  const best = k.best && !s.passed ? { image: rel(i, path.join(k.dir,
    k.best.file)), score: k.best.score, round: k.best.round } : undefined;
  fs.writeFileSync(path.join(k.dir, 'loop.json'), JSON.stringify(
    loopOf(c, i, k, s), null, 1));
  DETAIL.set(row, { calls: k.calls, best });
  return row;
}
