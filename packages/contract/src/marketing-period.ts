// The period of a plan (LEDGER 4nr): the owner sells no monthly plans,
// so a plan, its order, its approval and its prices are for a period
// the client chooses: a start, an end and a length in days. The key
// of a period is what every record of the plan carries.
import { z } from "zod";
import { MarketingPeriod } from "./marketing-fields";
import { IsoDate } from "./primitives";

/** The most days one period may hold. */
export const MARKETING_PERIOD_MAX_DAYS = 366;

const DAY_MS = 86_400_000;
const at = (d: string) => Date.parse(`${d}T00:00:00Z`);
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Whole days from one date to a later one. */
export const marketingDaysBetween = (from: string, to: string): number =>
  Math.round((at(to) - at(from)) / DAY_MS);

/** A period as the client sees it: both ends are days of it. */
export const MarketingPlanPeriod = z.strictObject({
  start: IsoDate,
  end: IsoDate,
  days: z.number().int().min(1).max(MARKETING_PERIOD_MAX_DAYS),
}).refine((p) => marketingDaysBetween(p.start, p.end) + 1 === p.days,
  { message: "the days are the start to the end, both counted",
    path: ["days"] });
export type MarketingPlanPeriod = z.infer<typeof MarketingPlanPeriod>;

/** The period that starts on a day and holds this many days, or null
 * when the start is not a date or the length is out of range. */
export function marketingPeriodFrom(start: string, days: number):
  MarketingPlanPeriod | null {
  if (!IsoDate.safeParse(start).success || !Number.isInteger(days)
    || days < 1 || days > MARKETING_PERIOD_MAX_DAYS) return null;
  return { start, end: iso(at(start) + (days - 1) * DAY_MS), days };
}

/** The key of a period: "2026-12-20-45d". */
export const marketingPeriodKey = (p: MarketingPlanPeriod):
  string => `${p.start}-${p.days}d`;

/** The period a key names, or null when it names none. */
export function marketingPeriodOf(key: string): MarketingPlanPeriod | null {
  if (!MarketingPeriod.safeParse(key).success) return null;
  return marketingPeriodFrom(key.slice(0, 10), Number(key.slice(11, -1)));
}

/** The day in Dubai (UTC+4, no summer time) of a time; a day given
 * as a day, or what is no time, stays as written. */
export function marketingDubaiDay(t: string): string {
  const ms = t.length > 10 ? Date.parse(t) : Number.NaN;
  return Number.isNaN(ms) ? t.slice(0, 10) : iso(ms + 4 * 3_600_000);
}

/** Is this day (YYYY-MM-DD, or a longer ISO time) inside the period? */
export function marketingPeriodHas(key: string, day: string): boolean {
  const p = marketingPeriodOf(key);
  const d = marketingDubaiDay(day);
  return p !== null && IsoDate.safeParse(d).success
    && d >= p.start && d <= p.end;
}

/** The one-day period of a day that is in no plan's period: a cost
 * or a log made then is filed under it, never under a month. */
export const marketingDayPeriodKey = (day: string): string =>
  `${day.slice(0, 10)}-1d`;

/** The period `n` periods after this one (before, when `n` is
 * negative): the same number of days, whole periods apart. Null when
 * the key is no period or the result runs out of range. */
export function marketingPeriodShift(key: string, n: number):
  string | null {
  const p = marketingPeriodOf(key);
  if (p === null || !Number.isInteger(n)) return null;
  const start = iso(at(p.start) + n * p.days * DAY_MS);
  return marketingPeriodFrom(start, p.days) === null ? null
    : `${start}-${p.days}d`;
}

/** How many whole periods (of the later one's length) the start of
 * `earlier` is before the start of `later`; null when either is no
 * period. */
export function marketingPeriodsApart(later: string, earlier: string):
  number | null {
  const a = marketingPeriodOf(later);
  const b = marketingPeriodOf(earlier);
  return a === null || b === null ? null
    : Math.round(marketingDaysBetween(b.start, a.start) / a.days);
}
