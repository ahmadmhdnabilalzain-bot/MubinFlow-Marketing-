// The summary of a concept-preview run, written next to the record and
// printed, so a run that went badly says so (no silent end): the calls
// made, what they cost against the estimate, each held concept with
// why, and, when no concept passed, a plain "none passed" outcome with
// the best image and its reasons for the next step to decide. It signs
// nothing.
import fs from 'node:fs';
import path from 'node:path';
import { DETAIL } from './preview-run.mjs';

export const SUMMARY = 'concept-preview-summary.json';

const sum = (rows, k) => rows.reduce((a, r) => a + (DETAIL.get(r)?.calls?.[k]
  ?? 0), 0);

/** The summary of the rows of a run. `cost`: the run's real cost;
 * `e`: { estimateUsd, hardStopUsd }. */
export function summaryOf(rows, cost, e) {
  const passed = rows.filter((r) => r.outcome === 'passed');
  const waiting = rows.filter((r) => r.outcome === 'awaiting-owner');
  const held = rows.filter((r) => r.outcome === 'held');
  const bests = held.map((r) => ({ r, b: DETAIL.get(r)?.best }))
    .filter((x) => x.b).sort((a, b) => b.b.score - a.b.score);
  const stopped = rows.map((r) => DETAIL.get(r)?.stopped).find(Boolean);
  const none = passed.length === 0 && waiting.length === 0;
  return { outcome: waiting.length > 0 ? 'awaiting owner' : none
    ? 'none passed' : held.length > 0 ? 'some held' : 'all passed',
  passed: passed.length, awaitingOwner: waiting.length, total: rows.length,
  calls: { writer: sum(rows, 'writer'), image: sum(rows, 'image'),
    judge: sum(rows, 'judge') }, costUsd: Number(cost.toFixed(4)),
  estimateUsd: Number(e.estimateUsd.toFixed(4)),
  hardStopUsd: Number(e.hardStopUsd.toFixed(4)),
  ...(stopped ? { stoppedBy: stopped } : {}),
  held: held.map((r) => ({ concept: r.concept, rounds: r.rounds,
    costUsd: r.costUsd, reasons: r.reasons })),
  ...(none && bests[0] ? { best: { concept: bests[0].r.concept,
    image: bests[0].b.image, score: bests[0].b.score, round:
    bests[0].b.round, reasons: bests[0].r.reasons } } : {}) };
}

/** Writes the summary beside the record; returns its path. */
export function writeSummary(docs, s) {
  const file = path.join(docs, SUMMARY);
  fs.mkdirSync(docs, { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(s, null, 2)}\n`);
  return file;
}

/** The summary as lines: loud when anything is held or stopped. */
export function summaryLines(s) {
  const out = [`SUMMARY concept-preview: ${s.passed} of ${s.total} passed, `
    + `${s.awaitingOwner ?? 0} awaiting the owner; `
    + `${s.calls.writer} prompt, ${s.calls.image} image, ${s.calls.judge} `
    + `judge calls; USD ${s.costUsd} (estimate ${s.estimateUsd}, hard `
    + `stop ${s.hardStopUsd})`];
  if (s.stoppedBy) out.push(`  STOPPED: ${s.stoppedBy}`);
  for (const h of s.held) out.push(`  HELD ${h.concept} after ${h.rounds} `
    + `round(s): ${h.reasons.join('; ').slice(0, 300)}`);
  if (s.outcome === 'none passed') {
    out.push('  NONE PASSED: the step is not signed; the next step decides'
      + `${s.best ? `; best image ${s.best.image} (${s.best.concept}, `
        + `round ${s.best.round}, score ${s.best.score})` : '; no image '
        + 'was made'}`);
  }
  return out;
}
