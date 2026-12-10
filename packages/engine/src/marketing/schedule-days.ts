// Schedule days: working-day arithmetic on calendar dates.
// Source read (2026-12-10): `figures-alarms.ts` in this package, which
// fixes the Gulf weekend as Saturday and Sunday; the `project-plan`
// template, which counts tasks in working days and lets a plan remove
// listed dates (holidays). No clock is read: every date comes in.
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

const DAY_MS = 86_400_000;

/** The days that do not count: weekday numbers (0 Sunday to 6
 * Saturday) and dates removed from the plan (`YYYY-MM-DD`). */
export type MarketingCalendar = {
  weekend: readonly number[];
  holidays: readonly string[];
};

/** The Gulf calendar: Saturday and Sunday off, no dates removed. */
export const MARKETING_GULF_CALENDAR: MarketingCalendar =
  { weekend: [0, 6], holidays: [] };

/** A calendar date as a UTC time, or null when it is not a real one. */
export function marketingDayTime(date: unknown): number | null {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }
  const t = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(t)) return null;
  return new Date(t).toISOString().slice(0, 10) === date ? t : null;
}

const text = (t: number) => new Date(t).toISOString().slice(0, 10);

/** True when the calendar counts the date as a working day. */
export function marketingIsWorkingDay(date: string,
  cal: MarketingCalendar = MARKETING_GULF_CALENDAR): boolean {
  const t = marketingDayTime(date);
  if (t === null) return false;
  return !cal.weekend.includes(new Date(t).getUTCDay())
    && !cal.holidays.includes(date);
}

/** The calendar is usable: it leaves at least one working weekday. */
export function marketingCalendarOk(cal: MarketingCalendar): boolean {
  return cal.weekend.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)
    && new Set(cal.weekend).size < 7
    && cal.holidays.every((h) => marketingDayTime(h) !== null);
}

/** The date `n` working days from a working date (negative: back). A
 * date that is not a working day first moves forward for n >= 0 and
 * back for n < 0, so `n = 0` is always a working day. */
export function marketingAddWorkingDays(date: string, n: number,
  cal: MarketingCalendar = MARKETING_GULF_CALENDAR): string | null {
  let t = marketingDayTime(date);
  if (t === null || !Number.isInteger(n) || !marketingCalendarOk(cal)) {
    return null;
  }
  const step = n < 0 ? -1 : 1;
  while (!marketingIsWorkingDay(text(t), cal)) t += step * DAY_MS;
  for (let left = Math.abs(n); left > 0;) {
    t += step * DAY_MS;
    if (marketingIsWorkingDay(text(t), cal)) left--;
  }
  return text(t);
}

/** The date itself when it is a working day, else the one before. */
export function marketingLastWorkingDay(date: string,
  cal: MarketingCalendar = MARKETING_GULF_CALENDAR): string | null {
  let t = marketingDayTime(date);
  if (t === null || !marketingCalendarOk(cal)) return null;
  while (!marketingIsWorkingDay(text(t), cal)) t -= DAY_MS;
  return text(t);
}

/** Working days after `from` up to and including `to`: 0 for the same
 * day, negative when `to` is first. Null for a date that is not real. */
export function marketingWorkingDaysBetween(from: string, to: string,
  cal: MarketingCalendar = MARKETING_GULF_CALENDAR): number | null {
  const a = marketingDayTime(from);
  const b = marketingDayTime(to);
  if (a === null || b === null || !marketingCalendarOk(cal)) return null;
  if (b < a) {
    const back = marketingWorkingDaysBetween(to, from, cal);
    return back === null ? null : -back;
  }
  let n = 0;
  for (let t = a + DAY_MS; t <= b; t += DAY_MS) {
    if (marketingIsWorkingDay(text(t), cal)) n++;
  }
  return n;
}

/** One refused schedule: a code from the closed list, one sentence. */
export type MarketingScheduleCode = "bad-date" | "bad-calendar"
  | "bad-task" | "unknown-task" | "cycle" | "duplicate-task"
  | "over-cap" | "bad-input";
export type MarketingScheduleRefusal =
  MarketingRefusal<MarketingScheduleCode>;

/** Builds a schedule refusal. */
export const marketingScheduleRefuse = (code: MarketingScheduleCode,
  message: string): MarketingScheduleRefusal =>
  marketingRefuse(code, message);
