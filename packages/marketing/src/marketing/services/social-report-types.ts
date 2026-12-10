// The weekly social report's figures: one week of one platform's daily
// readings, set against the client's own earlier weeks (never an
// industry average). Code works every figure out from the readings; the
// written report is only checked against them. Nothing here is a claim
// of compliance: a figure is "not given" where the platform gives none.
import type { MarketingDayFigure } from "@payroll/contract";

/** Figures that add up over days. Followers is a level, treated apart. */
export const MARKETING_SOCIAL_REPORT_FLOWS = ["reach", "views", "profileVisits",
  "likes", "comments", "shares", "saves", "interactions",
  "linkTaps"] as const satisfies readonly MarketingDayFigure[];
export type MarketingSocialReportFlow =
  (typeof MARKETING_SOCIAL_REPORT_FLOWS)[number];
export type MarketingSocialReportFigure =
  MarketingSocialReportFlow | "followers";

/** Days a week, and weeks a baseline, need before they count. */
export const MARKETING_SOCIAL_REPORT_MIN_DAYS = 4;
export const MARKETING_SOCIAL_REPORT_BASE_WEEKS = 4;
export const MARKETING_SOCIAL_REPORT_MIN_BASE_WEEKS = 2;

/** One day as the roll-up reads it. */
export type MarketingSocialDay = { day: string; state: "read" | "failed";
  figures?: Partial<Record<MarketingDayFigure,
    number | { notGiven: string }>> | undefined };

/** The client's own earlier weeks a figure is set against. */
export type MarketingSocialBase = {
  /** The weeks used, oldest first. */
  weeks: string[];
  /** The days read in those weeks, and the total over them. */
  days: number;
  total: number;
  /** The base rate: total over days read (a flow), or the average
   * weekly gain (followers). */
  rate: number;
};

export type MarketingSocialChange = { pct: number; direction: "up" | "down"
  | "level" } | { pct: null; why: string };

export type MarketingSocialFigure =
  | { state: "not-given"; why: string }
  | { state: "given"; figure: MarketingSocialReportFigure;
    /** The week's total; for followers, the net gain of the week. */
    total: number; days: number;
    /** Total over days read; for followers, the same as total. */
    rate: number; base?: MarketingSocialBase; change: MarketingSocialChange };

export type MarketingSocialPlatformWeek = {
  platform: string; week: string; daysRead: number;
  daysMissing: string[]; enough: boolean;
  figures: Partial<Record<MarketingSocialReportFigure, MarketingSocialFigure>>;
};

/** Monday to Sunday of an ISO week, as dates. */
export function marketingSocialWeekDays(week: string): string[] {
  const m = /^(\d{4})-W(\d{2})$/.exec(week);
  if (!m) return [];
  const jan4 = new Date(Date.UTC(Number(m[1]), 0, 4));
  const monday = jan4.getTime() - ((jan4.getUTCDay() + 6) % 7) * 864e5
    + (Number(m[2]) - 1) * 7 * 864e5;
  return Array.from({ length: 7 }, (_, i) => new Date(monday + i * 864e5)
    .toISOString().slice(0, 10));
}

/** The ISO week a number of weeks before this one. */
export function marketingSocialWeekBefore(week: string, n: number): string {
  const first = marketingSocialWeekDays(week)[0];
  if (!first) return week;
  const d = new Date(Date.parse(`${first}T00:00:00Z`) - n * 7 * 864e5);
  const t = new Date(d);
  t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7) + 3);
  const jan4 = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
  const w = 1 + Math.round(((t.getTime() - jan4.getTime()) / 864e5 - 3
    + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return `${t.getUTCFullYear()}-W${String(w).padStart(2, "0")}`;
}
