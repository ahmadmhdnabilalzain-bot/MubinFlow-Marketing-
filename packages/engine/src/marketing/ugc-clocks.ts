// The UGC clocks, in UAE working days (LEDGER 4gb). Pure: dates in, a
// verdict out. `ugc-rules.ts` holds the silent-creator strike; this
// holds the rest of the owner's list.
import {
  MARKETING_GULF_CALENDAR, marketingWorkingDaysBetween,
} from "./schedule-days";
import { marketingUgcStrike } from "./ugc-rules";

/** Working days a creator has to accept and propose a date. */
export const MARKETING_UGC_ACCEPT_DAYS = 3;
/** Working days after the visit (or receipt) to deliver the clip. */
export const MARKETING_UGC_DELIVER_DAYS = 5;
/** Working days a client may stay silent when asked for a date. */
export const MARKETING_UGC_CLIENT_DAYS = 3;

const day = (iso: string) => iso.slice(0, 10);
const since = (from: string, now: string) =>
  marketingWorkingDaysBetween(day(from), day(now),
    MARKETING_GULF_CALENDAR);

export type MarketingUgcVerdict =
  | { action: "wait" }
  | { action: "refund-in-full"; creator: "warning" | "ban" }
  | { action: "slot-lost"; refund: false }
  | { action: "next-creator"; creator: "warning" | "ban" };

/** Creator has not accepted and proposed a date within 3 days: the
 * client is refunded in full (the one exception to no-refund) and the
 * creator is warned; a second time, banned. */
export function marketingUgcAcceptClock(i: { offeredAt: string;
  now: string; earlierStrikes: number }): MarketingUgcVerdict {
  const n = since(i.offeredAt, i.now);
  return n !== null && n >= MARKETING_UGC_ACCEPT_DAYS
    ? { action: "refund-in-full",
      creator: marketingUgcStrike(i.earlierStrikes) }
    : { action: "wait" };
}

/** Client silent for 3 days when asked for a date: the slot is lost,
 * with no refund. */
export function marketingUgcClientClock(i: { askedAt: string;
  now: string }): MarketingUgcVerdict {
  const n = since(i.askedAt, i.now);
  return n !== null && n >= MARKETING_UGC_CLIENT_DAYS
    ? { action: "slot-lost", refund: false } : { action: "wait" };
}

/** The shoot clock starts at the visit, or for a shipped product at
 * receipt: never before. Delivery is due within 5 days of it. A late
 * clip goes to the next creator at no cost to the client. */
export function marketingUgcDeliverClock(i: { startedAt: string | null;
  now: string; earlierStrikes: number }): MarketingUgcVerdict {
  if (i.startedAt === null) return { action: "wait" };
  const n = since(i.startedAt, i.now);
  return n !== null && n > MARKETING_UGC_DELIVER_DAYS
    ? { action: "next-creator",
      creator: marketingUgcStrike(i.earlierStrikes) }
    : { action: "wait" };
}

/** A failed check: one reshoot; the second failure goes to the next
 * creator at no cost, and the first creator is warned. */
export const marketingUgcCheckFailed = (failures: number):
  "reshoot" | "next-creator" =>
  failures <= 1 ? "reshoot" : "next-creator";

/** Who pays when a job is cancelled: a creator's late cancellation is
 * a warning; a client's means the job is paid as booked. */
export const marketingUgcCancel = (by: "creator" | "client"):
  { creator?: "warning"; clientPaysAsBooked?: true } =>
  by === "creator" ? { creator: "warning" }
    : { clientPaysAsBooked: true };

/** An expired permit suspends the creator until it is renewed. */
export function marketingUgcPermitOk(i: { number: string;
  expiresOn: string; today: string }): boolean {
  return i.number.trim() !== "" && i.expiresOn >= i.today;
}
