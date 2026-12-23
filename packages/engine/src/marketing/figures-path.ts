// Targets against actuals: the path of a chosen target as daily lines,
// the actual read from the daily readings, and the standing with its
// reason. A target is per 30 days (its baseline is a 28-day total
// scaled to 30), so the actual is a rate per 30 days, from the days
// that were read; a day not read is left out, never counted as 0.
import type {
  MarketingDayFigure, MarketingFigureValue, MarketingTargetRow,
} from "@payroll/contract";
import {
  targetDay, targetLine, targetStanding,
} from "./targets-standing";
import { targetDaysBetween } from "./targets-sources";

/** A daily reading as these rules need it. */
export type DayLike = { day: string; state: "read" | "failed";
  figures?: Partial<Record<MarketingDayFigure, MarketingFigureValue>>
    | undefined };

/** Days the actual looks back over, and the fewest it needs. */
export const MARKETING_ACTUAL_SPAN = 28;
export const MARKETING_ACTUAL_MIN_DAYS = 14;
/** Days a week needs read to be judged. */
export const MARKETING_WEEK_MIN_DAYS = 4;

const NAMES: Record<string, MarketingDayFigure> = {
  "reach": "reach", "views": "views", "profile visits": "profileVisits",
  "profile views": "profileVisits", "followers": "followers",
  "interactions": "interactions", "link taps": "linkTaps",
  "link clicks": "linkTaps",
};

/** The daily figure a target's measure is read from, if one is. */
export const marketingFigureOfMeasure = (measure: string) =>
  NAMES[measure.trim().toLowerCase()];

/** The date `n` days after a date. */
export function marketingAddDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000)
    .toISOString().slice(0, 10);
}

/** The path of a row as daily lines from day 0 to day 90: the line to
 * `low` and to `high`. Empty with the reason where there is no
 * baseline to start from. */
export function marketingTargetPath(row: MarketingTargetRow,
  startsOn: string): { lines: { day: string; n: number; low: number;
    high: number }[]; why?: string } {
  if ("noReading" in row.baseline) {
    return { lines: [], why: row.baseline.noReading };
  }
  const base = row.baseline.value;
  const lines = Array.from({ length: 91 }, (_, n) => ({
    day: marketingAddDays(startsOn, n), n,
    low: round(targetLine(base, row.low, n)),
    high: round(targetLine(base, row.high, n)) }));
  return { lines };
}

const round = (n: number) => Math.round(n * 100) / 100;

/** The rate per 30 days over the days read in `from` to `to`. */
export function marketingActualRate(days: readonly DayLike[],
  figure: MarketingDayFigure, from: string, to: string,
  minDays: number): { value: number | null; n: number; why: string } {
  const seen = new Map<string, number>();
  for (const d of days) {
    const v = d.figures?.[figure];
    if (d.state === "read" && d.day >= from && d.day <= to
      && typeof v === "number") seen.set(d.day, v);
  }
  const n = seen.size;
  const total = targetDaysBetween(from, to) + 1;
  if (n < minDays) {
    return { value: null, n, why: `${n} of ${total} days have a ${figure}`
      + ` figure; ${minDays} are needed` };
  }
  const sum = [...seen.values()].reduce((a, b) => a + b, 0);
  return { value: Math.round((sum / n) * 30), n,
    why: `${figure} on ${n} of ${total} days, as a rate per 30 days` };
}

/** What the standing of one target is, on a day, and why. */
export type StandingAnswer = {
  standing: "ahead" | "on-the-path" | "behind" | "not-read";
  actual: number | null; pathLow: number | null; pathHigh: number | null;
  reason: string;
};

/** The standing of one chosen target on `today`. */
export function marketingStanding(row: MarketingTargetRow,
  startsOn: string, today: string, days: readonly DayLike[]):
  StandingAnswer {
  const none = (reason: string): StandingAnswer => ({ standing:
    "not-read", actual: null, pathLow: null, pathHigh: null, reason });
  const figure = marketingFigureOfMeasure(row.measure);
  if (!figure) return none(`no daily figure is read for "${row.measure}"`);
  const a = marketingActualRate(days, figure,
    marketingAddDays(today, -(MARKETING_ACTUAL_SPAN - 1)), today,
    MARKETING_ACTUAL_MIN_DAYS);
  if (a.value === null) return none(a.why);
  const s = targetStanding(row, targetDay(startsOn, today), a.value);
  if (s.state === "not-judged") return none(s.why);
  const standing = s.state === "on-course" ? "on-the-path" : s.state;
  return { standing, actual: a.value, pathLow: s.expectedLow,
    pathHigh: s.expectedHigh, reason: `${a.why}: ${a.value} against `
    + `${s.expectedLow} to ${s.expectedHigh} on day ${s.day}` };
}

/** Whether a week ran under the low line of the path: its rate per 30
 * days against the line on its last day. Null where too few days. */
export function marketingWeekBehind(row: MarketingTargetRow,
  startsOn: string, weekDays: readonly string[],
  days: readonly DayLike[]): { behind: boolean | null; figures: string } {
  const figure = marketingFigureOfMeasure(row.measure);
  const last = weekDays[weekDays.length - 1];
  if (!figure || !last || "noReading" in row.baseline) {
    return { behind: null, figures: "no path to read the week against" };
  }
  const a = marketingActualRate(days, figure, weekDays[0] as string, last,
    MARKETING_WEEK_MIN_DAYS);
  if (a.value === null) return { behind: null, figures: a.why };
  const day = targetDay(startsOn, last);
  if (day < 0) {
    return { behind: null, figures: "the week ended before the targets" };
  }
  const line = round(targetLine(row.baseline.value, row.low, day));
  return { behind: a.value < line, figures: `${a.why}: ${a.value} `
    + `against the low line of ${line}` };
}

/** Whether the last `runs` days up to `asOf` were each not read. */
export function marketingNotReadRunning(days: readonly DayLike[],
  asOf: string, runs = 3): boolean {
  const ok = new Set(days.filter((d) => d.state === "read")
    .map((d) => d.day));
  return Array.from({ length: runs }, (_, i) =>
    marketingAddDays(asOf, -i)).every((d) => !ok.has(d));
}
