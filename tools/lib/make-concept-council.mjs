// The council a website concept is made from (LEDGER 4lm, 4lc): the run
// file the order recorded (or --council-run names), read and checked as
// the order's council-record is. The council's own code gate is its
// sign-off, so a recorded, accepted council holds `council-record`.
import path from 'node:path';
import { host } from './make-util.mjs';
import { councilProblems } from './order-wiring.mjs';
import { councilRunProblems, readRun } from './make-concept.mjs';

/** { run, found, problems, signed }: `signed` is the order's signed list
 * with `council-record` held, or undefined when the council is refused. */
export async function councilOf(order, opts) {
  // card path (4yg): the client picked a card, so there is no council
  if (order.ownerPick?.card) {
    return { problems: [], signed: order.signed ?? [] };
  }
  await host();
  const found = opts['council-run'] ?? order.councilRun?.file;
  const run = found ? readRun(path.resolve(found)) : null;
  const problems = councilRunProblems(order, run, found);
  if (problems.length === 0) {
    const m = await import('../../packages/marketing/src/marketing/'
      + 'index.ts');
    problems.push(...councilProblems(m.marketingCouncilRecordBody(run))
      .map((p) => `make-council: ${p}`));
  }
  const signed = problems.length > 0 ? undefined
    : [...new Set([...(order.signed ?? []), 'council-record'])];
  return { run, found, problems, signed };
}
