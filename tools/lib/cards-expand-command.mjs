// `visual-flow.mjs cards-expand <order.json> --preflight | --rehearse |
// --paid --job-number <n>` (LEDGER 4yg, step 8). --preflight prints the
// pick, what blocks a paid run and the estimate, with no call.
// --rehearse runs `make website-concept` on a copy of the job folder
// with stand-ins at USD 0. --paid is `make website-concept` itself,
// refused while the review hold stands (4ua).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cardPickOf } from './card-pick.mjs';
import { brandHeader } from './make-concept.mjs';
import { cardConcept, pickedCard } from './concept-expand.mjs';
import { reviewBlock } from './expand-hold.mjs';
import { docOf } from './make-host.mjs';
import { dirOf, openMakeHost, refuse } from './make-util.mjs';
import { makeDispatch } from './visual-flow-make.mjs';

const ART = 'website-concept';
/** Maker session and one review (concept-path-review.md, section 4). */
export const EXPAND_ESTIMATE_USD = 4;
const USAGE = 'usage: node tools/visual-flow.mjs cards-expand <order.json> '
  + '--preflight | --rehearse | --paid --job-number <n>';

/** What stops a paid run today, and what comes after it. */
export function holdsOf(order, runsDir) {
  const out = [];
  const review = reviewBlock(order, runsDir);
  if (review) out.push(review);
  out.push('before the build: the Arabic editor (Claude only) approves the '
    + 'Arabic half of the picked headline ("English / Arabic", 4qg, 4mn)');
  return out;
}

async function preflight(file, order) {
  const rule = await import('../../packages/contract/src/index.ts');
  const concept = cardConcept(order, pickedCard(order), brandHeader(order),
    rule);
  console.log(JSON.stringify({ pick: cardPickOf(order).id,
    words: cardPickOf(order).words, fixes: cardPickOf(order).fixes,
    screens: concept.screenIds, estimateUsd: EXPAND_ESTIMATE_USD,
    holds: holdsOf(order, path.join(dirOf(file), 'runs')) }, null, 2));
}

/** A throwaway copy of the job folder and a jobs root; nothing of the
 * real order is written. */
function sandbox(file, order) {
  const top = fs.mkdtempSync(path.join(os.tmpdir(), 'cards-expand-'));
  const dir = path.join(top, 'order');
  fs.cpSync(path.dirname(path.resolve(file)), dir, { recursive: true });
  const jobs = path.join(top, 'jobs');
  const job = 'INT-rehearsal';
  fs.mkdirSync(path.join(jobs, 'internal', job), { recursive: true });
  return { file: path.join(dir, path.basename(file)), jobs, job, order };
}

async function rehearse(file, order, deps) {
  const s = sandbox(file, order);
  // stand-ins only: the testkit's open gates, never a real call
  await import('./gate-testkit.mjs');
  const { plantBrief } = await import('./brief-fixture.mjs');
  plantBrief(s.jobs, order.orderId);
  const stand = await import('./cards-expand-standin.mjs');
  const rule = await import('../../packages/contract/src/index.ts');
  const brand = brandHeader(order);
  const concept = cardConcept(order, pickedCard(order), brand, rule);
  process.env.MF_JOBS_ROOT = s.jobs;
  // a rehearsal writes no line in the repository's spend record
  process.env.MF_SPEND_ROOT = path.join(s.jobs, 'spend');
  const w = await openMakeHost(s.file, order);
  const had = await docOf(w, ART);
  await w.close();
  const next = (had?.record.envelope.version ?? 0) + 1;
  await makeDispatch('make', s.file, ART, { 'job-number': s.job,
    'jobs-root': s.jobs }, { ...deps, ask: stand.standInReview(concept.id),
    captureProbe: async () => [], ensure: async () => {},
    session: stand.standInSession(stand.submission(order, concept, brand,
      next)) });
  console.log(`REHEARSAL (USD 0) in ${path.dirname(s.file)}`);
}

/** The command. `deps`: the flow's own make dependencies. */
export async function cardsExpandCommand(file, opts, deps) {
  const paid = opts.paid === true;
  if (!opts.preflight && !opts.rehearse && !paid) return refuse([USAGE]);
  const order = deps.read(file);
  if (!cardPickOf(order)) {
    return refuse(['cards-expand: no card is picked; owner-pick first']);
  }
  if (opts.preflight) return preflight(file, order);
  if (opts.rehearse) return rehearse(file, order, deps);
  if (!opts['job-number']) {
    return refuse(['REFUSED: a paid run needs --job-number (its spend line)']);
  }
  return makeDispatch('make', file, ART, opts, deps);
}
