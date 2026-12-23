import { z } from "zod";
import { IsoDate } from "@payroll/contract";
import { GULF_COUNTRIES } from "./gulf-calendar-data";
import { GulfAnnouncement } from "./gulf-calendar-moving";
import { gulfPostingHours } from "./gulf-calendar-ramadan";
import type { GulfPostingHours } from "./gulf-calendar-ramadan";
import { gulfAnnouncementFindings, gulfDayIn, gulfFinding, gulfIndexFor,
  gulfRefuse, gulfVerdict,
  gulfWhy } from "./gulf-calendar-check";
import type { GulfCheckAnswer, GulfFinding } from "./gulf-calendar-check";

const Slot = z.looseObject({ id: z.string(),
  slot: z.string().regex(/^\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d$/),
  platform: z.string() }).refine((s) =>
  IsoDate.safeParse(s.slot.slice(0, 10)).success,
{ message: "The slot is not a calendar date." });
const Moment = z.looseObject({ moment: z.string(), when: z.string(),
  estimate: z.boolean() });
/** The parts of a content calendar the dates are checked from: the
 * `month`, `postSlots`, `shootDays` and `calendarMoments` of its body. */
const Input = z.strictObject({
  country: z.enum(GULF_COUNTRIES),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  postSlots: z.array(Slot),
  shootDays: z.array(IsoDate).optional(),
  calendarMoments: z.array(Moment).optional(),
  audience: z.enum(["consumer", "b2b"]).optional(),
  iftar: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  announcements: z.array(GulfAnnouncement).optional(),
});
export type GulfContentCalendarInput = z.input<typeof Input>;

const mins = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3);
const inWindow = (t: string, w: { from: string; to: string;
  endsNextDay?: boolean }) => w.endsNextDay
  ? mins(t) >= mins(w.from) || mins(t) <= mins(w.to)
  : mins(t) >= mins(w.from) && mins(t) <= mins(w.to);

function slotFindings(i: number, slot: string, hours: GulfPostingHours | null,
  b2b: boolean, why: string, status: string, month: string): GulfFinding[] {
  const path = `postSlots.${i}.slot`;
  const out: GulfFinding[] = [];
  const date = slot.slice(0, 10);
  if (!date.startsWith(month)) {
    out.push(gulfFinding("slot-outside-month", "error", path,
      `The slot is not in ${month}.`, date));
  }
  if (b2b && (status === "weekend" || status === "holiday")) {
    out.push(gulfFinding("slot-not-working-day", "error", path,
      `A B2B slot falls on a day off (${why}).`, date));
  } else if (status === "uncertain") {
    out.push(gulfFinding("slot-in-lunar-window", "warning", path,
      `The day may be off (${why}) until the date is announced.`, date));
  }
  const time = slot.slice(11);
  if (hours && hours.windows.length > 0 && hours.ramadan !== "out"
    && !hours.windows.some((w) => inWindow(time, w))) {
    out.push(gulfFinding("slot-outside-ramadan-hours", "warning", path,
      `The time is outside the Ramadan window (${hours.windows
        .map((w) => `${w.from} to ${w.to}`).join(", ")}).`, date));
  }
  return out;
}

function momentFindings(a: z.infer<typeof Input>, month: string):
  GulfFinding[] {
  const moments = a.calendarMoments ?? [];
  const dates = moments.map((m) => /^\d{4}-\d{2}-\d{2}/.exec(m.when)?.[0])
    .filter((d): d is string => d !== undefined);
  if (dates.length === 0) return [];
  const ix = gulfIndexFor(a.country, dates, a.announcements);
  if (!ix.ok) return [];
  const out: GulfFinding[] = [];
  moments.forEach((m, i) => {
    const date = /^\d{4}-\d{2}-\d{2}/.exec(m.when)?.[0];
    if (!date) return;
    const lunar = ix.index.marks.get(date)?.filter((k) =>
      k.status === "estimate") ?? [];
    if (lunar.length > 0 && !m.estimate) {
      out.push(gulfFinding("moment-estimate-not-marked", "error",
        `calendarMoments.${i}.estimate`, `${m.moment}: the date is an `
        + "estimate until announced (" + lunar.map((k) => k.name).join(", ")
        + "), so the row must say estimate.", date));
    }
    if (!date.startsWith(month)) {
      out.push(gulfFinding("moment-outside-month", "warning",
        `calendarMoments.${i}.when`, `${m.moment}: not in ${month}.`, date));
    }
  });
  return out;
}

/** Check the dates of a content calendar against the Gulf calendar:
 * slots inside the month, B2B slots on working days, lunar-window days
 * flagged, Ramadan posting hours, shoot days on working days, and moments
 * on moving dates marked as estimates. */
export function gulfCheckContentCalendar(input: GulfContentCalendarInput):
  GulfCheckAnswer {
  const r = Input.safeParse(input);
  if (!r.success) {
    return gulfRefuse("The content calendar facts are not valid.");
  }
  const a = r.data;
  const dates = [...a.postSlots.map((s) => s.slot.slice(0, 10)),
    ...(a.shootDays ?? [])];
  const told = gulfAnnouncementFindings(a.announcements);
  if (dates.length === 0) {
    return gulfVerdict([...told, ...momentFindings(a, a.month)]);
  }
  const ix = gulfIndexFor(a.country, dates, a.announcements);
  if (!ix.ok) return ix;
  const out: GulfFinding[] = [];
  a.postSlots.forEach((s, i) => {
    const date = s.slot.slice(0, 10);
    const day = gulfDayIn(ix.index, date);
    const hours = gulfPostingHours({ country: a.country, date,
      audience: a.audience ?? "consumer",
      ...(a.iftar ? { iftar: a.iftar } : {}),
      announcements: a.announcements ?? [] });
    out.push(...slotFindings(i, s.slot, hours.ok ? hours.hours : null,
      a.audience === "b2b", gulfWhy(day), day.status, a.month));
  });
  (a.shootDays ?? []).forEach((d, i) => {
    const day = gulfDayIn(ix.index, d);
    if (day.status === "weekend" || day.status === "holiday") {
      out.push(gulfFinding("shoot-day-not-working", "error",
        `shootDays.${i}`, `A shoot day falls on a day off (${gulfWhy(day)}).`,
        d));
    } else if (day.status === "uncertain") {
      out.push(gulfFinding("shoot-day-in-lunar-window", "warning",
        `shootDays.${i}`, `The shoot day may be off (${gulfWhy(day)}).`, d));
    }
  });
  return gulfVerdict([...told, ...out, ...momentFindings(a, a.month)]);
}
