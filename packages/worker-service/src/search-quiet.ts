// A seat that gives no answer is no failed try on a search order: nothing
// is counted and nothing gives up. The order's clock asks again 10 minutes,
// one hour and six hours after the first silence, then every six hours,
// for as long as the order is open.
import { dueAfter } from "./order-held";

/** The step a seat has not answered: since when, how often asked and
 * when last. */
export type Quiet = { step: string; since: string; tries: number;
  last: string };

/** A talk's own wake this soon after an asking is that asking again. */
const SAME_MS = 5 * 60_000;

/** True where the model door marked the fault (claude-ask.mjs `noAnswer`):
 * no answer came at all. */
export const unanswered = (e: unknown): boolean =>
  (e as { noAnswer?: unknown } | null)?.noAnswer === true;

export const quieted = (was: Quiet | undefined, step: string,
  at: string): Quiet => (was?.step === step
  ? { ...was, tries: was.tries + 1, last: at }
  : { step, since: at, tries: 1, last: at });

/** True where the seat is asked at `at`: the clock is due, or a talk or a
 * person woke the step (`woken`) apart from the last asking. */
export const quietDue = (q: Quiet, at: string, woken: boolean): boolean =>
  Date.parse(at) - Date.parse(q.since) >= dueAfter(q.tries - 1) * 60_000
  || (woken && Date.parse(at) - Date.parse(q.last) >= SAME_MS);
