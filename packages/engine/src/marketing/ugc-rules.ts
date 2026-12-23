// The rules of an open UGC request (LEDGER 4nq, 4gb, 4no). The client's
// payment is held while the request is open; a creator's acceptance
// takes it; no acceptance by the deadline lets the hold go (the money
// never left the client: not a refund). A creator who accepts and goes
// quiet for 3 working days is warned, then banned, and the request
// reopens. Pure: dates in, a verdict out.
import {
  MARKETING_GULF_CALENDAR, marketingWorkingDaysBetween,
} from "./schedule-days";

/** Working days of silence before a creator is warned or banned. */
export const MARKETING_UGC_SILENT_DAYS = 3;

const DAY_MS = 86_400_000;
const GULF_MS = 4 * 3_600_000;
/** The Dubai date of an instant; a plain date is already one. */
export function marketingUgcDay(iso: string): string {
  const t = iso.length > 10 ? Date.parse(iso) : Number.NaN;
  return Number.isNaN(t) ? iso.slice(0, 10)
    : new Date(t + GULF_MS).toISOString().slice(0, 10);
}

/** The deadline: the posting instant plus whole days. */
export function marketingUgcDeadline(postedAt: string, days: number):
string | null {
  const t = Date.parse(postedAt);
  return Number.isNaN(t) || !Number.isInteger(days) || days < 1
    ? null : new Date(t + days * DAY_MS).toISOString();
}

/** What to do with a request whose deadline is `deadline`. `captured`
 * is whether a creator's acceptance has taken the payment: once taken,
 * it can no longer be let go, so a lapse goes to the operator and the
 * job stays open until delivered (LEDGER 4ea). */
export function marketingUgcDue(i: { now: string; deadline: string;
  captured: boolean }): "wait" | "release" | "operator" {
  const n = Date.parse(i.now), d = Date.parse(i.deadline);
  if (Number.isNaN(n) || Number.isNaN(d) || n <= d) return "wait";
  return i.captured ? "operator" : "release";
}

/** Whether an accepting creator has been silent long enough. */
export function marketingUgcSilent(i: { acceptedAt: string; now: string;
  lastWordAt?: string }): boolean {
  const since = marketingUgcDay(i.lastWordAt ?? i.acceptedAt);
  const n = marketingWorkingDaysBetween(since, marketingUgcDay(i.now),
    MARKETING_GULF_CALENDAR);
  return n !== null && n >= MARKETING_UGC_SILENT_DAYS;
}

/** The first silence is a warning; a second is a ban (4gb). */
export const marketingUgcStrike = (earlier: number): "warning" | "ban" =>
  earlier >= 1 ? "ban" : "warning";
