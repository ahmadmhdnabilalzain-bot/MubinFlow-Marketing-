import { z } from "zod";
import { IsoDate } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { GULF_COUNTRIES, GULF_WEEKS } from "./gulf-calendar-data";
import type { GulfCountry } from "./gulf-calendar-data";
import { gulfAddDays, gulfWeekday } from "./gulf-calendar-dates";
import { GulfAnnouncement } from "./gulf-calendar-moving";
import type { GulfMovingCode } from "./gulf-calendar-moving";
import { gulfIndex, gulfSpan, gulfWeekendOn } from "./gulf-calendar-index";
import type { GulfIndex } from "./gulf-calendar-index";

/** `uncertain`: a lunar holiday window leaves the day open. */
export type GulfDayStatus = "working" | "weekend" | "holiday" | "uncertain";

/** What a date is in a country: its status now, its status if the
 * expected lunar dates hold, and why. */
export type GulfDay = {
  date: string;
  weekday: number;
  status: GulfDayStatus;
  expected: "working" | "weekend" | "holiday";
  names: string[];
  halfDayEndsAt?: string;
};

export type GulfWorkCode = GulfMovingCode | "invalid-request";
export type GulfDayAnswer =
  | { ok: true; day: GulfDay }
  | MarketingRefusal<GulfWorkCode>;

const Base = {
  country: z.enum(GULF_COUNTRIES),
  announcements: z.array(GulfAnnouncement).optional(),
  /** Days the client is off beyond the public holidays. */
  daysOff: z.array(IsoDate).optional(),
};
const DayInput = z.strictObject({ ...Base, date: IsoDate });
export type GulfDayInput = z.input<typeof DayInput>;

const BAD = (m: string) => marketingRefuse("invalid-request" as const, m);

/** Classify one date of a span against an index. */
export function gulfClassify(ix: GulfIndex, date: string): GulfDay {
  const wd = gulfWeekday(date)!;
  const marks = ix.marks.get(date) ?? [];
  const off = ix.extraOff.has(date);
  const names = [...marks.map((m) => m.name),
    ...(off ? ["Client day off"] : [])];
  const half = GULF_WEEKS[ix.country].halfDays.find((h) => h.weekday === wd);
  const base = { date, weekday: wd, names,
    ...(half ? { halfDayEndsAt: half.endsAt } : {}) };
  if (gulfWeekendOn(ix.country, date).includes(wd)) {
    return { ...base, status: "weekend", expected: "weekend" };
  }
  if (off || marks.some((m) => m.certain)) {
    return { ...base, status: "holiday", expected: "holiday" };
  }
  if (marks.length > 0) {
    return { ...base, status: "uncertain", expected:
      marks.some((m) => m.expected) ? "holiday" : "working" };
  }
  return { ...base, status: "working", expected: "working" };
}

/** What one date is: working, weekend, holiday, or open (uncertain). */
export function gulfDay(input: GulfDayInput): GulfDayAnswer {
  const r = DayInput.safeParse(input);
  if (!r.success) return BAD("The country or the date is not valid.");
  const d = r.data;
  const ix = gulfIndex(d.country, d.date, d.date, d.announcements,
    d.daysOff);
  return ix.ok ? { ok: true, day: gulfClassify(ix.index, d.date) } : ix;
}

const Between = z.strictObject({ ...Base, from: IsoDate, to: IsoDate,
  include: z.enum(["both", "start", "end", "neither"]).optional() });
export type GulfBetweenInput = z.input<typeof Between>;

/** Working days of a span as a range: `min` counts only the days that
 * are surely working, `max` every day that could be, `expected` takes
 * the expected lunar dates. A half day counts as a working day. */
export type GulfWorkingDays = { min: number; expected: number; max: number;
  uncertain: string[]; halfDays: number; off: GulfDay[] };
export type GulfBetweenAnswer =
  | { ok: true; days: GulfWorkingDays }
  | MarketingRefusal<GulfWorkCode>;

/** Working days between two dates; both ends count unless `include` says
 * otherwise. A span that runs backwards is refused, not counted
 * negative. */
export function gulfWorkingDays(input: GulfBetweenInput): GulfBetweenAnswer {
  const r = Between.safeParse(input);
  if (!r.success) return BAD("The country or the dates are not valid.");
  const d = r.data;
  if (d.to < d.from) return BAD("The span ends before it starts.");
  const ix = gulfIndex(d.country, d.from, d.to, d.announcements, d.daysOff);
  if (!ix.ok) return ix;
  const inc = d.include ?? "both";
  const all = gulfSpan(d.from, d.to).filter((x) =>
    !(x === d.from && (inc === "end" || inc === "neither"))
    && !(x === d.to && (inc === "start" || inc === "neither")));
  const days = all.map((x) => gulfClassify(ix.index, x));
  const ok = days.filter((x) => x.status === "working");
  const open = days.filter((x) => x.status === "uncertain");
  return { ok: true, days: { min: ok.length, max: ok.length + open.length,
    expected: days.filter((x) => x.expected === "working").length,
    uncertain: open.map((x) => x.date),
    halfDays: ok.filter((x) => x.halfDayEndsAt).length,
    off: days.filter((x) => x.status !== "working") } };
}

const Next = z.strictObject({ ...Base, date: IsoDate,
  onOrAfter: z.boolean().optional() });
export type GulfNextInput = z.input<typeof Next>;
/** The next working day: `expected` on the expected lunar dates,
 * `earliest` the first day that could be working, `latest` the first
 * day that is surely working. */
export type GulfNextAnswer =
  | { ok: true; expected: string; earliest: string; latest: string }
  | MarketingRefusal<GulfWorkCode>;

/** The next working day after a date (or on it, with `onOrAfter`). A
 * span of 60 days with no working day is refused. */
export function gulfNextWorkingDay(input: GulfNextInput): GulfNextAnswer {
  const r = Next.safeParse(input);
  if (!r.success) return BAD("The country or the date is not valid.");
  const d = r.data;
  const start = d.onOrAfter ? d.date : gulfAddDays(d.date, 1)!;
  const end = gulfAddDays(start, 60)!;
  const ix = gulfIndex(d.country, start, end, d.announcements, d.daysOff);
  if (!ix.ok) return ix;
  const days = gulfSpan(start, end).map((x) => gulfClassify(ix.index, x));
  const find = (f: (x: GulfDay) => boolean) => days.find(f)?.date;
  const expected = find((x) => x.expected === "working");
  const earliest = find((x) => x.status === "working"
    || x.status === "uncertain");
  const latest = find((x) => x.status === "working");
  return expected && earliest && latest
    ? { ok: true, expected, earliest, latest }
    : BAD("No working day within 60 days.");
}
