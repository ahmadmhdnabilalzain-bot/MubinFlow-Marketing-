// The first publishing day of a social order (LEDGER 4wm): asked at
// intake, in the client's own time zone (Asia/Dubai). The earliest day
// offered is 5 UAE working days after payment (LEDGER 4xb); before
// payment the screen says "5 working days after you pay" and an earlier
// date is refused in words. When the queue cannot make this month in
// 24 hours, the earliest day offered moves to keep 5 working days
// after the month is ready, and why is recorded for the owner.
import type { ServiceRecords } from "./records";
import {
  BEFORE_PAYMENT, earliestFirstDay, firstDayFault, floorOf,
} from "./social-calendar";
import type { FactsRecord } from "./social-order-store";
import { capacityOf, type Capacity, type Load } from "./social-window";
import { mixOf, type Mix } from "./social-calendar";
import { splitOf, withSplit } from "./social-split";

export const CAPACITY = "social-capacity";
export const FIRST_DAY = "social-first-day";
const key = (c: string, o: string) => `${c}/${o}`;

/** What decides whether the queue can make a month in 24 hours: the
 * work-unit load, or a function over the month's mix (W-CAPACITY's
 * model, tools/lib/capacity.mjs, through the app's adapter). */
export type Cap = Load | ((mix: Mix, now: string) => Capacity);

export type Offer = { earliest: string; floor: string; paid: boolean;
  /** What the picker shows as its note before payment. */
  note: string; moved: boolean };

/** The floor of an order now: payment plus 5 UAE working days (or,
 * before payment, now plus 5), later when the queue is too long. */
export function floorFor(f: { payment?: { at: string }; count?: number;
  perPeriod?: Partial<Mix> },
  now: string, load?: Cap): { floor: string; why?: string;
    firstDay?: string } {
  const paidAt = f.payment?.at;
  if (paidAt || !load) return { floor: floorOf(paidAt ?? now) };
  const mix = mixOf(f.count ?? 0, f.perPeriod);
  const c = typeof load === "function" ? load(mix, now)
    : capacityOf(now, mix, load);
  return c.ok ? { floor: floorOf(now) }
    : { floor: floorOf(now, c.readyAt), why: c.why, firstDay: c.firstDay };
}

/** The picker's earliest day and its note. */
export async function offerFirstDay(r: ServiceRecords, client: string,
  order: string, now: string, load?: Cap): Promise<Offer> {
  const f = await r.get<FactsRecord>("social-facts", key(client, order));
  const mix = f ? withSplit(f.perPeriod, await splitOf(r, client, order))
    : undefined;
  const x = floorFor(f ? { ...f, ...(mix ? { perPeriod: mix } : {}) }
    : { count: 0 }, now, load);
  if (x.why) await r.put(CAPACITY, key(client, order),
    { at: now, why: x.why, firstDay: x.firstDay });
  const paid = f?.payment !== undefined;
  return { earliest: earliestFirstDay(x.floor), floor: x.floor, paid,
    note: paid ? "" : BEFORE_PAYMENT, moved: x.why !== undefined };
}

export type Chosen = { ok: true; day: string }
  | { ok: false; message: string; earliest: string };

/** Keeps the day the client chose, or refuses it in words. */
export async function setFirstDay(r: ServiceRecords, client: string,
  order: string, day: string, now: string, load?: Cap): Promise<Chosen> {
  const o = await offerFirstDay(r, client, order, now, load);
  const why = firstDayFault(day, o.floor, o.paid);
  if (why) return { ok: false, message: why, earliest: o.earliest };
  // kept beside the facts: the order's record may not exist yet
  await r.put(FIRST_DAY, key(client, order), { day, at: now });
  return { ok: true, day };
}

/** At payment the chosen day is checked again against the real floor:
 * a day chosen before paying that is now too early moves to the
 * earliest allowed, and the move is reported. */
export function settleFirstDay(chosen: string | undefined, paidAt: string):
  { day: string; moved: boolean } {
  const earliest = earliestFirstDay(floorOf(paidAt));
  return chosen && chosen >= earliest ? { day: chosen, moved: false }
    : { day: earliest, moved: chosen !== undefined };
}
