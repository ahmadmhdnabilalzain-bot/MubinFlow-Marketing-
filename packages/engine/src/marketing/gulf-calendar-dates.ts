import {
  GULF_UMM_AL_QURA_FIRST,
  GULF_UMM_AL_QURA_LAST,
  GULF_UMM_AL_QURA_STARTS,
} from "./gulf-calendar-table";

const DAY_MS = 86_400_000;
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Whole days since 1970-01-01 of a real calendar date, else null. */
export function gulfDayNumber(iso: string): number | null {
  const m = ISO.exec(iso);
  if (!m) return null;
  const ms = Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!);
  const back = new Date(ms).toISOString().slice(0, 10);
  return back === iso ? ms / DAY_MS : null;
}

/** The ISO date of a day number. */
export function gulfIsoOf(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

/** An ISO date moved by whole days (null for a date that is not real). */
export function gulfAddDays(iso: string, days: number): string | null {
  const n = gulfDayNumber(iso);
  return n === null ? null : gulfIsoOf(n + days);
}

/** Weekday of an ISO date: 0 is Sunday, 6 is Saturday; null if not real. */
export function gulfWeekday(iso: string): number | null {
  const n = gulfDayNumber(iso);
  return n === null ? null : (((n + 4) % 7) + 7) % 7;
}

/** Weekday names in the order of `gulfWeekday`. */
export const GULF_WEEKDAY_NAMES = ["sunday", "monday", "tuesday",
  "wednesday", "thursday", "friday", "saturday"] as const;

/** A Hijri date by the Umm al-Qura table. */
export type GulfHijri = { year: number; month: number; day: number };

const startOf = (y: number, m: number): string | undefined =>
  GULF_UMM_AL_QURA_STARTS[y]?.[m - 1];

/** True when the table holds the whole Hijri year. */
export const gulfHijriYearKnown = (y: number): boolean =>
  Number.isInteger(y) && y >= GULF_UMM_AL_QURA_FIRST
  && y <= GULF_UMM_AL_QURA_LAST;

/** Gregorian ISO date of a Hijri date, or null outside the table or
 * for a day the month does not have. */
export function gulfHijriToIso(h: GulfHijri): string | null {
  if (!gulfHijriYearKnown(h.year) || h.month < 1 || h.month > 12
    || h.day < 1) return null;
  const first = startOf(h.year, h.month);
  if (!first) return null;
  const iso = gulfAddDays(first, h.day - 1);
  const len = gulfHijriMonthLength(h.year, h.month);
  return iso === null || len === null || h.day > len ? null : iso;
}

/** Days in a Hijri month (29 or 30), or null outside the table. */
export function gulfHijriMonthLength(y: number, m: number): number | null {
  if (!gulfHijriYearKnown(y) || m < 1 || m > 12) return null;
  const a = startOf(y, m);
  const nextY = m === 12 ? y + 1 : y;
  const b = startOf(nextY, m === 12 ? 1 : m + 1);
  const na = a ? gulfDayNumber(a) : null;
  const nb = b ? gulfDayNumber(b) : null;
  return na === null || nb === null ? null : nb - na;
}

/** The Hijri date of a Gregorian ISO date, or null outside the table. */
export function gulfIsoToHijri(iso: string): GulfHijri | null {
  const n = gulfDayNumber(iso);
  if (n === null) return null;
  for (let y = GULF_UMM_AL_QURA_FIRST; y <= GULF_UMM_AL_QURA_LAST; y++) {
    for (let m = 12; m >= 1; m--) {
      const s = startOf(y, m);
      const sn = s ? gulfDayNumber(s) : null;
      if (sn !== null && n >= sn) {
        const len = gulfHijriMonthLength(y, m);
        if (len !== null && n < sn + len) {
          return { year: y, month: m, day: n - sn + 1 };
        }
      }
    }
  }
  return null;
}
