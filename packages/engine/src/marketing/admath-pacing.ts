// Pacing: the spend so far against an even plan, by day. The plan
// spreads the budget evenly over the whole days of the flight (first
// and last day both count); `asOf` is the last day whose spend is in
// `spent`. Dates are calendar dates, never a clock.
import { MARKETING_RUNAWAY_ITEMS } from "@payroll/contract";
import { z } from "zod";
import { marketingReadableDate } from "./common";
import {
  am2, amNonNegative, amPositive, amRead, amRefuse,
} from "./admath-input";
import type { MarketingAdMathRefusal } from "./admath-input";

const DAY_MS = 86_400_000;
const days = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`)
    - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
const Day = z.string().refine(marketingReadableDate,
  { message: "a real calendar date, YYYY-MM-DD" });

const Flight = z.strictObject({
  budget: amPositive, start: Day, end: Day,
  /** How far off the plan counts as on pace, as a share; 0.1 default. */
  tolerance: z.number().min(0).max(0.5).default(0.1),
});
const Input = Flight.extend({ asOf: Day, spent: amNonNegative });

/** Where the spend stands against the plan. */
export type MarketingPacingStatus = "not-started" | "on-pace" | "ahead"
  | "behind" | "overspent" | "finished";

/** The pacing of a flight on one day. */
export type MarketingPacing = {
  ok: true; status: MarketingPacingStatus; totalDays: number;
  daysElapsed: number; plannedToDate: number; spent: number;
  variance: number; paceRatio: number | null;
  projectedTotal: number | null; perDayToFinish: number | null;
  workings: string[];
};

function status(i: z.infer<typeof Input>, planned: number, elapsed: number,
  total: number): MarketingPacingStatus {
  if (i.spent > i.budget) return "overspent";
  if (elapsed === 0) return "not-started";
  if (elapsed >= total) return "finished";
  if (i.spent > planned * (1 + i.tolerance)) return "ahead";
  if (i.spent < planned * (1 - i.tolerance)) return "behind";
  return "on-pace";
}

/** The pacing on `asOf`: planned to date, the variance, the spend the
 * flight is heading for at this rate and what each remaining day may
 * spend to land on the budget. */
export function marketingPacing(input: unknown):
  MarketingPacing | MarketingAdMathRefusal {
  const r = amRead(Input, input);
  if (!r.ok) return r;
  const i = r.data;
  if (i.end < i.start) {
    return amRefuse("out-of-order", "the flight ends before it starts");
  }
  const total = days(i.start, i.end) + 1;
  const elapsed = Math.min(total, Math.max(0, days(i.start, i.asOf) + 1));
  if (elapsed === 0 && i.spent > 0) {
    return amRefuse("out-of-order", "spend is given for a day before "
      + "the flight starts");
  }
  const planned = i.budget * elapsed / total;
  const left = total - elapsed;
  return { ok: true, status: status(i, planned, elapsed, total),
    totalDays: total, daysElapsed: elapsed, plannedToDate: planned,
    spent: i.spent, variance: i.spent - planned,
    paceRatio: planned > 0 ? i.spent / planned : null,
    projectedTotal: elapsed > 0 ? i.spent / elapsed * total : null,
    perDayToFinish: left > 0 ? Math.max(0, i.budget - i.spent) / left
      : null,
    workings: [`planned to date = ${am2(i.budget)} x ${elapsed} / `
      + `${total} = ${am2(planned)}`,
    `variance = ${am2(i.spent)} - ${am2(planned)} = `
      + am2(i.spent - planned)] };
}

const Daily = Flight.extend({
  daily: z.array(z.strictObject({ date: Day, spend: amNonNegative }))
    .min(1).max(MARKETING_RUNAWAY_ITEMS),
});

/** One day of the table. */
export type MarketingPacingRow = { date: string; planned: number;
  actual: number; variance: number };

function missing(rows: { date: string }[], start: string): string | null {
  const sorted = rows.map((x) => x.date).sort();
  for (let k = 0; k < sorted.length; k++) {
    const want = new Date(Date.parse(`${start}T00:00:00Z`) + k * DAY_MS)
      .toISOString().slice(0, 10);
    if (sorted[k] !== want) return want;
  }
  return null;
}

/** The day-by-day table, planned and actual, running totals. Every
 * day from the start to the last one given must be given: a day that
 * is not given is never read as nought. */
export function marketingPacingDays(input: unknown):
  { ok: true; rows: MarketingPacingRow[] } | MarketingAdMathRefusal {
  const r = amRead(Daily, input);
  if (!r.ok) return r;
  const i = r.data;
  const total = days(i.start, i.end) + 1;
  if (total < 1) return amRefuse("out-of-order", "the flight ends "
    + "before it starts");
  const gap = missing(i.daily, i.start);
  if (gap !== null) return amRefuse("invalid-request", `the day ${gap} `
    + "is not given once, in order from the start; a day is never read "
    + "as nought");
  if (i.daily.length > total) return amRefuse("out-of-order", "a day "
    + "is given after the flight ends");
  const sorted = [...i.daily].sort((a, b) => a.date.localeCompare(b.date));
  let sum = 0;
  const rows = sorted.map((d, k) => {
    sum += d.spend;
    const planned = i.budget * (k + 1) / total;
    return { date: d.date, planned, actual: sum, variance: sum - planned };
  });
  return { ok: true, rows };
}
