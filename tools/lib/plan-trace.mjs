// The plan trace of a written piece (W-PLAN-TRACE): the free checks a
// film plan must pass before anything is made, and what the seat is
// given beside the film's description. Glue over plan-applied (rules
// the writer says it applied), script-shapes (the beats of a named
// shape) and plan-sheet (the plan against the film). Free.
import { appliedFaults, claimsText } from './plan-applied.mjs';
import { shapeFaults } from './script-shapes.mjs';
import { sheetOf, sheetReasons, sheetText } from './plan-sheet.mjs';

/** The reasons a written film's plan cannot be made; [] when it can. */
export function planFaults(w) {
  return [...appliedFaults(w), ...shapeFaults(w?.film)];
}

/** What the seat reads of the plan against the film: the sheet and the
 * writer's claims (the reviewer checks each), or undefined for a film
 * that has no shot-by-shot plan (a motion piece, a film not made). */
export function traceOf({ w, film, text }) {
  if (!w?.film?.shots || !film?.shots?.length || film.error) {
    return undefined;
  }
  const sheet = sheetOf({ film, plan: w.film.shots, text });
  const claims = claimsText(w);
  return { sheet, reasons: sheetReasons(sheet),
    text: [sheetText(sheet), claims].filter(Boolean).join('\n\n') };
}

// the trace of a facts object, kept beside it, never inside it: the
// facts go to the seat as they are, the sheet goes on the record
const kept = new WeakMap();
export const keepTrace = (facts, trace) => {
  if (trace) kept.set(facts, trace);
  return facts;
};
export const traceFor = (facts) => (facts ? kept.get(facts) : undefined);
