// Agency statistics: small, exact helpers the metrics share. Source
// read (2026-12-10): the `flow-metrics` framework of this repository
// (median and 85th percentile, "too few" under ten items). The
// percentile is the nearest-rank one: the value at rank `ceil(p n)`.
import { marketingDayTime, marketingWorkingDaysBetween } from
  "./schedule-days";
import type { MarketingCalendar } from "./schedule-days";
import { MARKETING_GULF_CALENDAR } from "./schedule-days";

/** The sample size under which the metrics give no figures. */
export const MARKETING_MIN_ITEMS = 10;

/** Nearest-rank percentile (0 < p <= 1), or null for no values. */
export function marketingPercentile(values: readonly number[],
  p: number): number | null {
  if (values.length === 0 || !(p > 0 && p <= 1)) return null;
  const s = [...values].sort((a, b) => a - b);
  return s[Math.max(0, Math.ceil(p * s.length) - 1)]!;
}

/** The median: the mean of the two middle values for an even count. */
export function marketingMedian(values: readonly number[]):
  number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** The mean, or null for no values. */
export const marketingMean = (values: readonly number[]) =>
  values.length === 0 ? null
    : values.reduce((a, b) => a + b, 0) / values.length;

/** A number to one decimal place. */
export const marketingRound1 = (n: number) => Math.round(n * 10) / 10;

/** Working days between two Gulf times (their dates), or null. */
export function marketingGulfDays(from: string, to: string,
  cal: MarketingCalendar = MARKETING_GULF_CALENDAR): number | null {
  if (marketingDayTime(from.slice(0, 10)) === null) return null;
  return marketingWorkingDaysBetween(from.slice(0, 10), to.slice(0, 10),
    cal);
}
