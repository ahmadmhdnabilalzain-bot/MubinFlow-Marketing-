// The period a client chooses for an order (LEDGER 4nr): a start day
// and a number of days. There is no default length and no month.
import {
  marketingPeriodFrom, type MarketingPlanPeriod,
} from "@payroll/contract";

/** What the client chooses: when the plan starts and for how long. */
export type PeriodChoice = { start: string; days: number };

/** The period the choice names, or null when it names none. */
export const periodOfChoice = (c: PeriodChoice | undefined):
  MarketingPlanPeriod | null =>
  c === undefined ? null : marketingPeriodFrom(c.start, c.days);

/** A one-day period, for a sale made on a day (the study fee). */
export const dayPeriod = (day: string): MarketingPlanPeriod =>
  marketingPeriodFrom(day, 1)!;
