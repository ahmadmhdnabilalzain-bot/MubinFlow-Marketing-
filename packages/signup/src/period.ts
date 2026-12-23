// The period a client chooses for an order (LEDGER 4nr): a start day
// and a number of days. The two social services are sold by the month
// (LEDGER 4uo): a month in full, paid in advance; every other service
// keeps its day count. There is no default length.
import {
  marketingDaysBetween, marketingPeriodFrom, type MarketingPlanPeriod,
} from "@payroll/contract";
import {
  MARKETING_MONTHLY_SERVICES, marketingIsMonthly, marketingMonthEnd,
} from "@payroll/marketing/marketing";

/** What the client chooses: when the plan starts and for how long. A
 * month names no days: it runs to the day before the same day next
 * month. */
export type PeriodChoice =
  | { start: string; days: number }
  | { start: string; month: true };

/** The services sold by the month (LEDGER 4uo): the one list, kept in
 * the marketing package. */
export const MONTHLY_SERVICES = MARKETING_MONTHLY_SERVICES;

/** Whether a service is sold by the month. */
export const isMonthly = marketingIsMonthly;

/** The last day of the month that starts on a day (null when the start
 * is not a date): the one copy, kept in the marketing package. */
export const monthEnd = marketingMonthEnd;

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

/** The UAE's date of an instant: UTC+4, with no summer time. */
export const uaeDay = (at: Date) =>
  new Date(at.getTime() + 4 * 3_600_000).toISOString().slice(0, 10);

/** A one-day period, for a sale made on a day (the study fee). */
export const dayPeriod = (day: string): MarketingPlanPeriod =>
  marketingPeriodFrom(day, 1)!;
