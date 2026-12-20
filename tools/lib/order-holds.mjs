// What holds a step of an order: a blocking client question that names
// the step, and a read-back that is not yet confirmed. One list for
// `make`, `next` and the council, so no step runs on an unanswered or
// mis-heard brief. An order that records neither is never held.
import { questionHolds } from './client-questions.mjs';
import { readBackHolds } from './read-back.mjs';

/** Why `step` is held on this order; [] when it is free to run. */
export const holdProblems = (order, step) => [
  ...readBackHolds(order, step), ...questionHolds(order, step)];

/** Every step id held right now, for the `next` report. */
export function heldNow(order, steps) {
  return steps.map((s) => ({ step: s, why: holdProblems(order, s) }))
    .filter((h) => h.why.length > 0);
}
