// This period beside the previous one of the same length (owner rule
// 4wk): one figure of one platform, honest in both directions. A fall
// is never shown in a colour that hides it, and no comparison is drawn
// when either period has too few days read: the minimum is named.
import type { MarketingDayFigure } from "@payroll/contract";
import { marketingActualRate, marketingAddDays } from "./figures-path";

type DayLike = Parameters<typeof marketingActualRate>[0][number];

/** Days read, in each of the two periods, before they are compared. */
export const COMPARE_MIN_DAYS = 7;
/** A change smaller than this share of the previous figure is level. */
export const LEVEL_BELOW = 0.02;

export type PeriodSide = { from: string; to: string;
  value: number | null; days: number; why: string };
export type Direction = "rose" | "fell" | "level" | "not-compared";
export type PeriodCompare = { figure: MarketingDayFigure; length: number;
  minDays: number; now: PeriodSide; previous: PeriodSide;
  direction: Direction; change: number | null;
  changePct: number | null; why: string };

function side(days: readonly DayLike[], figure: MarketingDayFigure,
  from: string, to: string, minDays: number): PeriodSide {
  const r = marketingActualRate(days, figure, from, to, minDays);
  return { from, to, value: r.value, days: r.n, why: r.why };
}

/** The figure over the last `length` days ending `today`, beside the
 * `length` days before them. Values are rates per 30 days. */
export function marketingComparePeriods(days: readonly DayLike[],
  figure: MarketingDayFigure, today: string, length: number,
  minDays = COMPARE_MIN_DAYS): PeriodCompare {
  const nowFrom = marketingAddDays(today, 1 - length);
  const prevTo = marketingAddDays(nowFrom, -1);
  const min = Math.min(minDays, length);
  const now = side(days, figure, nowFrom, today, min);
  const previous = side(days, figure,
    marketingAddDays(prevTo, 1 - length), prevTo, min);
  const base = { figure, length, minDays: min, now, previous };
  if (now.value === null || previous.value === null) {
    const bad = now.value === null ? "this period" : "the previous period";
    const w = now.value === null ? now : previous;
    return { ...base, direction: "not-compared", change: null,
      changePct: null, why: `Not compared: ${bad} has ${w.days} days read, `
        + `and at least ${min} are needed in each period.` };
  }
  const change = now.value - previous.value;
  const pct = previous.value === 0 ? null : change / previous.value;
  const level = pct === null ? change === 0 : Math.abs(pct) < LEVEL_BELOW;
  return { ...base, change, changePct: pct, why: "",
    direction: level ? "level" : change > 0 ? "rose" : "fell" };
}

/** The tone a change is shown in. A fall is always a warning and a rise
 * always good: every day figure is one more of which is better. The
 * words and the arrow carry it too, so colour is never the only sign. */
export const marketingChangeTone = (d: Direction):
  "accent" | "warn" | "neutral" => d === "fell" ? "warn"
  : d === "rose" ? "accent" : "neutral";

/** The change in plain words, for the screen and the messages. */
export function marketingChangeWords(c: PeriodCompare): string {
  if (c.direction === "not-compared") return c.why;
  const pct = c.changePct === null ? "" : ` (${Math.abs(
    Math.round(c.changePct * 100))}%)`;
  const was = `${c.previous.value} before`;
  if (c.direction === "level") return `Level: ${c.now.value}, ${was}.`;
  return `${c.direction === "rose" ? "Up" : "Down"} ${Math.abs(
    Math.round(c.change as number))}${pct}: ${c.now.value}, ${was}.`;
}
