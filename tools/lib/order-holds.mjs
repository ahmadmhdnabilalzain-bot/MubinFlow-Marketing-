// What holds a step of an order: a blocking client question that names
// the step, a read-back that is not yet confirmed, and concept work on
// an unpaid order (LEDGER 4re). One list for `make`, `next` and the
// council, so no step runs on an unanswered or mis-heard brief.
import { questionHolds } from './client-questions.mjs';
import { readBackHolds } from './read-back.mjs';
import { payHolds } from './pay-first.mjs';

/** Why `step` is held on this order; [] when it is free to run. */
export const holdProblems = (order, step) => [
  ...readBackHolds(order, step), ...questionHolds(order, step),
  ...payHolds(order, step)];

/** Every step id held right now, for the `next` report. */
export function heldNow(order, steps) {
  return steps.map((s) => ({ step: s, why: holdProblems(order, s) }))
    .filter((h) => h.why.length > 0);
}
