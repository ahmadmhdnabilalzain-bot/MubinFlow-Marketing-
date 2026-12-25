import { z } from "zod";
import { IsoDate } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { GULF_COUNTRIES } from "./gulf-calendar-data";
import { gulfAddDays, gulfDayNumber, gulfIsoToHijri }
  from "./gulf-calendar-dates";
import { GulfAnnouncement, gulfMovingDates } from "./gulf-calendar-moving";
import type { GulfMovingCode, GulfMovingDate }
  from "./gulf-calendar-moving";

/** Ramadan around a date: `in` surely, `maybe` in the lunar window of
 * its start or end, `out` surely not. */
export type GulfRamadanState = "in" | "maybe" | "out";

export type GulfRamadan = {
  state: GulfRamadanState;
  hijriYear: number;
  /** Day of Ramadan on the expected dates, else null. */
  day: number | null;
  start: GulfMovingDate;
  end: GulfMovingDate;
  /** 29 or 30 on the expected dates. */
  length: number;
};

export type GulfRamadanCode = GulfMovingCode | "invalid-request";
export type GulfRamadanAnswer =
  | { ok: true; state: GulfRamadanState; ramadan: GulfRamadan | null }
  | MarketingRefusal<GulfRamadanCode>;

const Input = z.strictObject({
  country: z.enum(GULF_COUNTRIES),
  date: IsoDate,
  announcements: z.array(GulfAnnouncement).optional(),
});
export type GulfRamadanInput = z.input<typeof Input>;

function stateOf(date: string, s: GulfMovingDate, e: GulfMovingDate):
  GulfRamadanState {
  if (date >= s.latest && date <= e.earliest) return "in";
  return date < s.earliest || date > e.latest ? "out" : "maybe";
}

/** Whether a date is in Ramadan, and the Ramadan it belongs to. A date
 * with no Ramadan within a month answers `out` with `ramadan: null`. */
export function gulfRamadan(input: GulfRamadanInput): GulfRamadanAnswer {
  const r = Input.safeParse(input);
  if (!r.success) {
    return marketingRefuse("invalid-request",
      "The country or the date is not valid.");
  }
  const { country, date } = r.data;
  const wide = gulfMovingDates({ country, from: gulfAddDays(date, -35)!,
    to: gulfAddDays(date, 35)!, announcements: r.data.announcements ?? [] });
  if (!wide.ok) return wide;
  const pick = (id: string, y: number) => wide.events.find((x) =>
    x.id === id && x.hijriYear === y);
  const y = gulfIsoToHijri(date)!.year;
  const start = pick("ramadan-start", y);
  const end = pick("ramadan-end", y);
  if (!start || !end) return { ok: true, state: "out", ramadan: null };
  const state = stateOf(date, start, end);
  const first = gulfDayNumber(start.expected)!;
  const length = gulfDayNumber(end.expected)! - first + 1;
  const n = gulfDayNumber(date)! - first + 1;
  return { ok: true, state, ramadan: { state, hijriYear: y, start, end,
    length, day: n >= 1 && n <= length ? n : null } };
}

const HM = /^([01]\d|2[0-3]):([0-5]\d)$/;
const toMin = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3);
const hm = (m: number) => `${String(Math.floor(m / 60) % 24)
  .padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** A time window of a day, Gulf local time. */
export type GulfWindow = { from: string; to: string;
  endsNextDay?: boolean; note: string };

export type GulfPostingHours = {
  ramadan: GulfRamadanState;
  /** Why the windows are what they are: every window here is the
   * judgement of the skill packs, not a platform or legal rule. */
  basis: "judgement";
  windows: GulfWindow[];
  avoid: GulfWindow[];
  notes: string[];
};

const Posting = z.strictObject({
  country: z.enum(GULF_COUNTRIES),
  date: IsoDate,
  audience: z.enum(["consumer", "b2b"]),
  /** Sunset prayer time of the day in the audience's city, HH:MM. */
  iftar: z.string().regex(HM).optional(),
  announcements: z.array(GulfAnnouncement).optional(),
});
export type GulfPostingInput = z.input<typeof Posting>;
export type GulfPostingAnswer =
  | { ok: true; hours: GulfPostingHours }
  | MarketingRefusal<GulfRamadanCode>;

/** Posting and calling windows for a date. In Ramadan the consumer
 * window opens an hour after iftar (20:30 when no iftar time is given)
 * and runs to 01:00; the iftar half hour either side is avoided. The
 * B2B window narrows to 10:00 to 13:00 against the shorter working
 * day. Outside Ramadan a consumer post follows the audience's own data,
 * so no window is invented; B2B is the morning, 09:00 to 12:00. */
export function gulfPostingHours(input: GulfPostingInput): GulfPostingAnswer {
  const r = Posting.safeParse(input);
  if (!r.success) {
    return marketingRefuse("invalid-request", "The request is not valid.");
  }
  const d = r.data;
  const rm = gulfRamadan({ country: d.country, date: d.date,
    announcements: d.announcements ?? [] });
  if (!rm.ok) return rm;
  const hours: GulfPostingHours = { ramadan: rm.state, basis: "judgement",
    windows: [], avoid: [], notes: [] };
  if (rm.state === "maybe") {
    hours.notes.push("The date is in the lunar window of the start or end "
      + "of Ramadan: plan for both, then confirm on the announcement.");
  }
  const night = rm.state !== "out";
  const friday = new Date(`${d.date}T00:00:00Z`).getUTCDay() === 5;
  if (d.audience === "b2b") b2b(night, friday, hours);
  else consumer(d.iftar, night, hours);
  return { ok: true, hours };
}

function b2b(ramadan: boolean, friday: boolean, h: GulfPostingHours) {
  h.windows.push(ramadan ? { from: "10:00", to: "13:00",
    note: "Ramadan hours are shorter: late morning." }
    : { from: "09:00", to: "12:00", note: "Morning, working days." });
  if (friday) h.avoid.push({ from: "12:30", to: "14:00",
    note: "Friday prayer: no time-critical send or call." });
  h.notes.push("Check the date is a working day with `gulfDay` first.");
}

function consumer(iftar: string | undefined, ramadan: boolean,
  h: GulfPostingHours) {
  if (!ramadan) {
    h.notes.push("No window is given: use the audience's own posting data.");
    return;
  }
  const open = iftar ? toMin(iftar) + 60 : toMin("20:30");
  h.windows.push({ from: hm(open), to: "01:00", endsNextDay: true,
    note: "After iftar and into the night, when the audience is awake." });
  if (iftar) {
    h.avoid.push({ from: hm(toMin(iftar) - 30), to: hm(toMin(iftar) + 30),
      note: "Iftar: do not schedule a campaign post at iftar itself." });
  } else {
    h.notes.push("No iftar time given: the window opens at 20:30.");
  }
}
