import { z } from "zod";
import { IsoDate, MARKETING_RUNAWAY_CHARS } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { GULF_COUNTRIES, GULF_MOVING, GULF_MOVING_HOLIDAYS,
  GULF_MOVING_IDS } from "./gulf-calendar-data";
import type { GulfCountry, GulfMovingDef, GulfMovingId }
  from "./gulf-calendar-data";
import { gulfAddDays, gulfDayNumber, gulfHijriToIso, gulfIsoToHijri,
  gulfHijriMonthLength } from "./gulf-calendar-dates";
import { GULF_UMM_AL_QURA_FIRST, GULF_UMM_AL_QURA_LAST }
  from "./gulf-calendar-table";

/** A lunar date is an estimate of this many days either side until the
 * official announcement. */
export const GULF_WINDOW_DAYS = 1;

/** The official announcement of a moving day, once made. `date` is the
 * first day of the event (the last day, for `ramadan-end`). `holidayDates`
 * is given when the holiday was moved or set apart from the event. */
export const GulfAnnouncement = z.strictObject({
  country: z.enum(GULF_COUNTRIES),
  event: z.enum(GULF_MOVING_IDS),
  hijriYear: z.number().int(),
  date: IsoDate,
  holidayDates: z.array(IsoDate).min(1).optional(),
  source: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  announcedOn: IsoDate,
});
export type GulfAnnouncement = z.infer<typeof GulfAnnouncement>;

/** One moving day with its window. */
export type GulfMovingDate = {
  id: GulfMovingId;
  name: string;
  nameAr: string;
  country: GulfCountry;
  hijriYear: number;
  expected: string;
  earliest: string;
  latest: string;
  status: "estimate" | "announced";
  holiday: boolean;
  /** Holiday days on the expected date, and the days that are a holiday
   * in every case (`certain`) or in some case (`possible`). */
  holidayDates: string[];
  certain: string[];
  possible: string[];
  announcement?: { source: string; announcedOn: string };
};

export type GulfMovingCode = "invalid-request" | "outside-table";
export type GulfMovingAnswer =
  | { ok: true; events: GulfMovingDate[] }
  | MarketingRefusal<GulfMovingCode>;

const Input = z.strictObject({
  country: z.enum(GULF_COUNTRIES),
  from: IsoDate,
  to: IsoDate,
  announcements: z.array(GulfAnnouncement).optional(),
});
export type GulfMovingInput = z.input<typeof Input>;

type Ann = readonly GulfAnnouncement[];

/** Announcements taken from official publications and recorded here by
 * a person, never by a plan being checked. None is recorded yet. */
export const GULF_ANNOUNCEMENTS: Ann = [];

/** A moon sighting moves a day this far from the table at most. */
const NEAR_DAYS = 2;

const tableDate = (y: number, d: GulfMovingDef): string | null =>
  d.day === 0 ? shift(gulfHijriToIso({ year: y, month: d.month + 1,
    day: 1 }), -1) : gulfHijriToIso({ year: y, month: d.month, day: d.day });
const shift = (iso: string | null, n: number): string | null =>
  iso === null ? null : gulfAddDays(iso, n);

/** Why an announcement is not believed, or null when it may be. */
export function gulfAnnouncementFault(a: GulfAnnouncement): string | null {
  const def = GULF_MOVING.find((d) => d.id === a.event)!;
  const table = tableDate(a.hijriYear, def);
  const from = (d: string, at: string) =>
    gulfDayNumber(d)! - gulfDayNumber(at)!;
  if (table === null || Math.abs(from(a.date, table)) > NEAR_DAYS) {
    return "its date is more than two days from the calendar's";
  }
  const days = a.holidayDates ?? [];
  if (days.some((d) => from(d, a.date) < -NEAR_DAYS
    || from(d, a.date) >= def.days + NEAR_DAYS)) {
    return "its holiday dates do not sit beside its date";
  }
  return [a.date, ...days].some((d) => a.announcedOn > d)
    ? "it is dated after the days it announces" : null;
}

function announced(c: GulfCountry, id: GulfMovingId, y: number, a: Ann) {
  return a.find((x) => x.country === c && x.event === id
    && x.hijriYear === y);
}

/** Holiday days from the first, with the UAE's day 30 of Ramadan. */
function holidayRun(c: GulfCountry, d: GulfMovingDef, first: string,
  ramadanDays: number | null): string[] {
  const run = Array.from({ length: d.days }, (_, i) =>
    gulfAddDays(first, i)!);
  const day30 = c === "ae" && d.id === "eid-al-fitr" && ramadanDays === 30;
  return day30 ? [gulfAddDays(first, -1)!, ...run] : run;
}

function build(c: GulfCountry, y: number, d: GulfMovingDef, a: Ann):
  GulfMovingDate | null {
  const table = tableDate(y, d);
  if (table === null) return null;
  const given = announced(c, d.id, y, a);
  const eid = announced(c, "eid-al-fitr", y, a);
  const derived = d.id === "ramadan-end" && !given && eid
    ? gulfAddDays(eid.date, -1) : null;
  const date = given?.date ?? derived ?? table;
  const isAnnounced = given !== undefined || derived !== null;
  const pad = isAnnounced ? 0 : GULF_WINDOW_DAYS;
  const start = announced(c, "ramadan-start", y, a);
  const monthLen = start && eid
    ? gulfDayNumber(eid.date)! - gulfDayNumber(start.date)!
    : gulfHijriMonthLength(y, 9);
  const holiday = GULF_MOVING_HOLIDAYS[c].includes(d.id);
  const sets = [...Array(2 * pad + 1).keys()].map((i) => {
    const first = gulfAddDays(date, i - pad)!;
    return holidayRun(c, d, first, monthLen);
  });
  const set = given?.holidayDates ? [given.holidayDates] : sets;
  const mid = set[Math.floor(set.length / 2)]!;
  const count = (s: string) => set.filter((r) => r.includes(s)).length;
  const all = [...new Set(set.flat())].sort();
  return { id: d.id, name: d.name, nameAr: d.nameAr, country: c,
    hijriYear: y, expected: date, earliest: gulfAddDays(date, -pad)!,
    latest: gulfAddDays(date, pad)!,
    status: isAnnounced ? "announced" : "estimate", holiday,
    holidayDates: holiday ? mid : [],
    certain: holiday ? all.filter((s) => count(s) === set.length) : [],
    possible: holiday ? all : [],
    ...(given ? { announcement: { source: given.source,
      announcedOn: given.announcedOn } } : {}) };
}

/** Every moving day of a country that touches a span of dates, each
 * with its window and whether the official announcement is in. */
export function gulfMovingDates(input: GulfMovingInput): GulfMovingAnswer {
  const r = Input.safeParse(input);
  if (!r.success || r.data.to < r.data.from) {
    return marketingRefuse("invalid-request",
      "The country and the span of dates are not valid.");
  }
  const { country, from, to } = r.data;
  // the record comes first: `announced` takes the first it finds
  const a = [...GULF_ANNOUNCEMENTS, ...r.data.announcements ?? []]
    .filter((x) => gulfAnnouncementFault(x) === null);
  const lo = gulfIsoToHijri(from)?.year;
  const hi = gulfIsoToHijri(to)?.year;
  if (lo === undefined || hi === undefined) {
    return marketingRefuse("outside-table", "The Umm al-Qura table holds "
      + `Hijri years ${GULF_UMM_AL_QURA_FIRST} to `
      + `${GULF_UMM_AL_QURA_LAST}: the span is outside it.`);
  }
  const events: GulfMovingDate[] = [];
  for (let y = lo - 1; y <= hi + 1; y++) {
    for (const d of GULF_MOVING) {
      const e = build(country, y, d, a);
      const days = e ? [e.earliest, e.latest, ...e.possible] : [];
      if (e && days.some((x) => x >= from && x <= to)) events.push(e);
    }
  }
  events.sort((x, z2) => x.expected.localeCompare(z2.expected)
    || x.id.localeCompare(z2.id));
  return { ok: true, events };
}
