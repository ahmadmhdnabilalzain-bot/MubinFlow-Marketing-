// The period a client chooses for an order (LEDGER 4nr): a start day
// and a number of days. The two social services are sold by the month
// (LEDGER 4uo): a month in full, paid in advance; every other service
// keeps its day count. There is no default length.
import {
  marketingDaysBetween, marketingPeriodFrom, type MarketingPlanPeriod,
} from "@payroll/contract";

/** What the client chooses: when the plan starts and for how long. A
 * month names no days: it runs to the day before the same day next
 * month. */
export type PeriodChoice =
  | { start: string; days: number }
  | { start: string; month: true };

/** The services sold by the month (LEDGER 4uo). */
export const MONTHLY_SERVICES = ["organic-social", "paid-social"] as const;

/** Whether a service is sold by the month. */
export const isMonthly = (service: string | undefined): boolean =>
  (MONTHLY_SERVICES as readonly string[]).includes(service ?? "");

const pad = (n: number) => String(n).padStart(2, "0");
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0))
  .getUTCDate();

/** The last day of the month that starts on a day: the day before the
 * same day of the next month; the last day of the next month when it
 * has no such day. Null when the start is not a date. */
export function monthEnd(start: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(start);
  if (!m || marketingPeriodFrom(start, 1) === null) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const ny = mo === 12 ? y + 1 : y;
  const nm = mo === 12 ? 1 : mo + 1;
  if (d > daysIn(ny, nm)) return `${ny}-${pad(nm)}-${pad(daysIn(ny, nm))}`;
  const first = `${ny}-${pad(nm)}-${pad(d)}`;
  const before = new Date(Date.parse(`${first}T00:00:00Z`) - 86_400_000);
  return before.toISOString().slice(0, 10);
}

/** The month that starts on a day, or null when the start is no date. */
export function monthPeriod(start: string): MarketingPlanPeriod | null {
  const end = monthEnd(start);
  return end === null ? null
    : marketingPeriodFrom(start, marketingDaysBetween(start, end) + 1);
}

/** The month after one: it starts the day after this one ends. */
export function nextMonthPeriod(p: MarketingPlanPeriod):
  MarketingPlanPeriod | null {
  const next = new Date(Date.parse(`${p.end}T00:00:00Z`) + 86_400_000);
  return monthPeriod(next.toISOString().slice(0, 10));
}

/** The choice a service takes: a month for the social services, the
 * days the client gave for any other; null when it gave none. */
export function choiceFor(service: string | undefined, start: string,
  days?: number): PeriodChoice | null {
  if (isMonthly(service)) return { start, month: true };
  return days === undefined ? null : { start, days };
}

/** The period the choice names, or null when it names none. */
export const periodOfChoice = (c: PeriodChoice | undefined):
  MarketingPlanPeriod | null => c === undefined ? null
  : "month" in c ? monthPeriod(c.start)
    : marketingPeriodFrom(c.start, c.days);

/** A one-day period, for a sale made on a day (the study fee). */
export const dayPeriod = (day: string): MarketingPlanPeriod =>
  marketingPeriodFrom(day, 1)!;
