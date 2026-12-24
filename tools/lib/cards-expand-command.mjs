// `visual-flow.mjs cards-expand <order.json> --preflight | --rehearse |
// --paid --job-number <n>` (LEDGER 4yg, step 8). --preflight prints the
// pick, what blocks a paid run and the estimate, with no call.
// --rehearse runs `make website-concept` on a copy of the job folder
// with stand-ins at USD 0, in a child process. --paid is `make
// website-concept` itself, refused while the review hold stands (4ua).
import { readCost } from './rule-price.mjs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cardPickOf } from './card-pick.mjs';
import { brandHeader } from './make-concept.mjs';
import { cardConcept, pickedCard } from './concept-expand.mjs';
import { reviewBlock } from './expand-hold.mjs';
import { dirOf, openMakeHost, refuse } from './make-util.mjs';
import { makeDispatch } from './visual-flow-make.mjs';

const ART = 'website-concept';
/** Maker session and one review (concept-path-review.md, section 4). */
// counted: USD 11.24 on card-b-1 (2026-12-24), writer and two reviews
export const EXPAND_ESTIMATE_USD = 11.5;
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
    ruleRead: readCost('website', 1, 6000).line,
    holds: holdsOf(order, path.join(dirOf(file), 'runs')) }, null, 2));
}

/** The rehearsal opens the test gate (4tr), so it runs in a process of
 * its own; this one, which can pay, never loads that kit. */
function rehearse(file) {
  const kit = fileURLToPath(new URL('./cards-expand-make-testkit.mjs',
    import.meta.url));
  const run = spawnSync(process.execPath, ['--import', 'tsx', kit, file],
    { stdio: 'inherit' });
  if (run.status !== 0) process.exitCode = run.status ?? 1;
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
  if (opts.rehearse) return rehearse(file);
  if (!opts['job-number']) {
    return refuse(['REFUSED: a paid run needs --job-number (its spend line)']);
  }
  return makeDispatch('make', file, ART, opts, deps);
}
