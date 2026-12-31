// A seat that gives no answer is no failed try on a search order: nothing
// is counted and nothing gives up. The order's clock asks again 10 minutes,
// one hour and six hours after the first silence, then every six hours,
// for as long as the order is open.
import { marketingTalkDueAt, marketingTalkWaits, type MarketingTalk }
  from "@payroll/engine/marketing";
import { isSilence } from "../../../tools/lib/seat-silence.mjs";
import { dueAfter } from "./order-held";

/** The step a seat has not answered: since when, how often asked, when
 * last and when next. */
export type Quiet = { step: string; since: string; tries: number;
  last: string; next: string; held?: true };

/** A talk's own wake this soon after an asking is that asking again. */
const SAME_MS = 5 * 60_000;

/** True where the model door says no answer was had: none came at all
 * (claude-ask.mjs `noAnswer`), or it holds the ask to make later
 * (paid-row.mjs `later`, a held row on the fault). Neither is a try. */
export const unanswered = (e: unknown): boolean => isSilence(e)
  || Boolean((e as { held?: unknown } | null)?.held);

/** True where our own review holds the draft (4ts): no try either, and
 * the team's row says so. */
export const heldDraft = (e: unknown): boolean =>
  (e as { heldDraft?: unknown } | null)?.heldDraft === true;

/** True where our key or credit was refused (seat-silence.mjs
 * `accountFault`): no try is counted, the team is told at once. */
export const refused = (e: unknown): boolean =>
  (e as { account?: unknown } | null)?.account === true;

/** Counted from the first silence. The next time is the first one of the
 * clock still to come, so times missed in a gap are never made up;
 * `tries` counts only the askings made. */
export function quieted(was: Quiet | undefined, step: string,
  at: string): Quiet {
  const had = was?.step === step ? was : undefined;
  const since = had?.since ?? at;
  const tries = (had?.tries ?? 0) + 1;
  const after = (from: string, minutes: number) =>
    new Date(Date.parse(from) + minutes * 60_000).toISOString();
  let n = tries - 1;
  while (Date.parse(after(since, dueAfter(n))) <= Date.parse(at)) n += 1;
  return { step, since, tries, last: at, next: after(since, dueAfter(n)) };
}

/** True where the seat is asked at `at`: the clock is due, or a talk or a
 * person woke the step (`woken`) apart from the last asking. */
export const quietDue = (q: Quiet, at: string, woken: boolean): boolean =>
  Date.parse(at) >= Date.parse(q.next)
  || (woken && Date.parse(at) - Date.parse(q.last) >= SAME_MS);

/** True where a seat that gave nothing on the talk is due again, as the
 * engine reckons it. */
export const talkOwed = (t: MarketingTalk, at: string): boolean => {
  const end = t.calls?.at(-1)?.end;
  return end !== undefined && end !== "answered"
    && marketingTalkWaits(t).some((who) => {
      const due = marketingTalkDueAt(t, who);
      return due !== undefined && Date.parse(due) <= Date.parse(at);
    });
};
