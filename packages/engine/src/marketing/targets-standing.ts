// Standing: where a client is against the line a target row draws.
// The line runs straight from the baseline at day 0 to the row's `low`
// at 30, 60 and 90 days; the same line to `high` marks "ahead".
import type { MarketingTargetRow } from "@payroll/contract";
import { targetDaysBetween } from "./targets-sources";

/** Where a reading stands against a row. */
export type TargetStanding =
  | { state: "not-judged"; why: string }
  | {
    state: "ahead" | "on-course" | "behind";
    day: number; reading: number; unit: string;
    expectedLow: number; expectedHigh: number;
    /** Only when behind: how far under the line, in the unit. */
    shortfall?: number;
  };

type Steps = MarketingTargetRow["low"];

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The line at a day: straight between day 0 (the baseline), 30, 60 and
 * 90; after day 90 it holds at the day-90 figure. */
export function targetLine(baseline: number, s: Steps, day: number):
number {
  const pts: [number, number][] = [[0, baseline], [30, s.d30],
    [60, s.d60], [90, s.d90]];
  if (day >= 90) return s.d90;
  const i = Math.floor(day / 30);
  const [d0, v0] = pts[i] as [number, number];
  const [d1, v1] = pts[i + 1] as [number, number];
  return v0 + ((v1 - v0) * (day - d0)) / (d1 - d0);
}

/** The day of a period: whole days from its start to `today`. */
export const targetDay = (startsOn: string, today: string): number =>
  targetDaysBetween(startsOn, today);

/** Ahead, on course or behind, for a row, a day and a reading. Behind
 * is below the line to `low`, with the shortfall in the row's unit;
 * ahead is at or above the line to `high`. */
export function targetStanding(row: MarketingTargetRow, day: number,
  reading: number): TargetStanding {
  if ("noReading" in row.baseline) {
    return { state: "not-judged", why: row.baseline.noReading };
  }
  if (!Number.isFinite(reading) || reading < 0 || !Number.isInteger(day)
    || day < 0) {
    return { state: "not-judged", why: "no usable day or reading" };
  }
  const base = row.baseline.value;
  const lo = round2(targetLine(base, row.low, day));
  const hi = round2(targetLine(base, row.high, day));
  const common = { day, reading, unit: row.unit, expectedLow: lo,
    expectedHigh: hi };
  if (reading < lo) {
    return { state: "behind", ...common, shortfall: round2(lo - reading) };
  }
  return { state: reading >= hi ? "ahead" : "on-course", ...common };
}
