import { GULF_FIXED, GULF_WEEKS } from "./gulf-calendar-data";
import type { GulfCountry, GulfFixed } from "./gulf-calendar-data";
import { gulfAddDays, gulfDayNumber, gulfIsoOf, gulfWeekday }
  from "./gulf-calendar-dates";
import { gulfMovingDates } from "./gulf-calendar-moving";
import type { GulfAnnouncement, GulfMovingCode, GulfMovingDate }
  from "./gulf-calendar-moving";
import type { MarketingRefusal } from "./common";

/** One reason a day is, or may be, a day off. */
export type GulfMark = {
  id: string;
  name: string;
  /** A day off in every case, or only in some (a lunar window). */
  certain: boolean;
  /** A day off on the expected date. */
  expected: boolean;
  status: "fixed" | "estimate" | "announced";
};

/** Every mark on every day of a span, for one country. */
export type GulfIndex = {
  country: GulfCountry;
  from: string;
  to: string;
  marks: Map<string, GulfMark[]>;
  moving: GulfMovingDate[];
  extraOff: Set<string>;
};

export type GulfIndexAnswer =
  | { ok: true; index: GulfIndex }
  | MarketingRefusal<GulfMovingCode>;

/** The weekend weekdays that apply on a date. */
export function gulfWeekendOn(c: GulfCountry, iso: string): readonly number[] {
  const w = GULF_WEEKS[c];
  return w.before && iso <= w.before.until ? w.before.weekend : w.weekend;
}

const add = (m: Map<string, GulfMark[]>, d: string, k: GulfMark) =>
  m.set(d, [...(m.get(d) ?? []), k]);

/** A fixed holiday's days; a Saudi weekend day moves by the civil rule. */
function fixedDays(c: GulfCountry, f: GulfFixed, year: number): string[] {
  const first = gulfIsoOf(Date.UTC(year, f.month - 1, f.day) / 86_400_000);
  return Array.from({ length: f.days }, (_, i) => {
    const d = gulfAddDays(first, i)!;
    const wd = gulfWeekday(d)!;
    if (!f.compensate || !gulfWeekendOn(c, d).includes(wd)) return d;
    return gulfAddDays(d, wd === 5 ? -1 : 1)!;
  });
}

/** Build the marks of a span: fixed days, moving days, and the days the
 * client has taken off (`extraOff`). */
export function gulfIndex(country: GulfCountry, from: string, to: string,
  announcements: readonly GulfAnnouncement[] = [],
  extraOff: readonly string[] = []): GulfIndexAnswer {
  const wide = gulfMovingDates({ country, from, to, announcements:
    [...announcements] });
  if (!wide.ok) return wide;
  const marks = new Map<string, GulfMark[]>();
  const y0 = +from.slice(0, 4);
  const y1 = +to.slice(0, 4);
  for (let y = y0 - 1; y <= y1 + 1; y++) {
    for (const f of GULF_FIXED.filter((x) => x.country === country
      && x.holiday)) {
      for (const d of fixedDays(country, f, y)) {
        add(marks, d, { id: f.id, name: f.name, certain: true,
          expected: true, status: "fixed" });
      }
    }
  }
  for (const e of wide.events.filter((x) => x.holiday)) {
    for (const d of e.possible) {
      add(marks, d, { id: e.id, name: e.name,
        certain: e.certain.includes(d), expected: e.holidayDates.includes(d),
        status: e.status });
    }
  }
  return { ok: true, index: { country, from, to, marks,
    moving: wide.events, extraOff: new Set(extraOff) } };
}

/** The span as day numbers, from..to inclusive. */
export function gulfSpan(from: string, to: string): string[] {
  const a = gulfDayNumber(from)!;
  const b = gulfDayNumber(to)!;
  return Array.from({ length: Math.max(0, b - a + 1) }, (_, i) =>
    gulfIsoOf(a + i));
}
