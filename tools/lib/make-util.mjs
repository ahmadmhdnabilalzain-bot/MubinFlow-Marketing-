// What `make` and `signoff` share (LEDGER 4lc): the host loaded on
// first use, the printing of a refusal, the paths and the step's spec.
import crypto from 'node:crypto';
import path from 'node:path';
import { MARKETING_TALK_ROUNDS as ROUNDS }
  from '../../packages/contract/src/marketing-rounds.ts';

// the product store and runner load the packages' TypeScript: only
// when a make or a signoff is really asked for
export const host = () => import('./make-host.mjs');
export const runStep = async (...a) => (await host()).runStep(...a);
export const docOf = async (...a) => (await host()).docOf(...a);
export const logEvent = async (...a) => (await host()).logEvent(...a);
export const approveDoc = async (...a) => (await host()).approveDoc(...a);
export const confirmWordOf = async (...a) => (await host()).confirmWordOf(...a);
export const openMakeHost = async (...a) => (await host()).openMakeHost(...a);

/** The most runs one `make` spends on a document: maker and signer for
 * each round, and one pair more for the seat above (LEDGER 4kf, 4rd; the
 * final seat's own returns hold the document). */
export const MAX_RUNS = 2 * ROUNDS + 2;

export const refuse = (list) => {
  for (const b of list) console.log(`REFUSED ${b}`);
  process.exitCode = 1;
};
export const uae = (ms) => new Date(ms + 4 * 3600_000).toISOString()
  .replace('Z', '+04:00');
export const rel = (p) => path.relative(process.cwd(), p);
export const sum = (runs) => runs.reduce((a, r) => a + (r.costUsd ?? 0), 0);
export const dirOf = (fileName) => path.dirname(path.resolve(fileName));
export const json = (v) => `${JSON.stringify(v, null, 2)}\n`;
/** The mark of a document's exact text: what a review was given. */
export const markOf = (text) => `sha256:${crypto.createHash('sha256')
  .update(text).digest('hex')}`;

/** The spec of one step for the host: the words are the host's own
 * (`marketingTodoOf`), with the line the artifact adds. */
export function specOf(w, base, o) {
  const step = { kind: o.kind, artifact: o.artifact, version: o.version,
    by: o.agent };
  const back = o.returned ?? {};
  return { jobNumber: base.job, period: base.period,
    shared: o.shared ?? base.shared, runsDir: base.runsDir, ...o,
    todo: w.m.marketingTodoOf(step, back.openItems ?? [], back.back,
      o.extra) };
}

export const outOfStep = (artifact, bad, runs) => ({ runs, why: 'make-out-of-'
  + `step: ${artifact} still says what the record does not after one `
  + `revision, so nothing is filed: ${bad.join(' | ')}` });

