import { z } from "zod";
import { IsoDate } from "@payroll/contract";
import { GULF_COUNTRIES, GULF_WEEKS } from "./gulf-calendar-data";
import type { GulfCountry } from "./gulf-calendar-data";
import { GULF_WEEKDAY_NAMES, gulfAddDays, gulfWeekday }
  from "./gulf-calendar-dates";
import { gulfWeekendOn } from "./gulf-calendar-index";
import { GulfAnnouncement, gulfMovingDates } from "./gulf-calendar-moving";
import { gulfWorkingDays } from "./gulf-calendar-work";
import { gulfDayIn, gulfFinding, gulfIndexFor, gulfRefuse, gulfVerdict,
  gulfWhy } from "./gulf-calendar-check";
import type { GulfCheckAnswer, GulfFinding } from "./gulf-calendar-check";

const Day = z.enum(GULF_WEEKDAY_NAMES);
/** The parts of a project plan the dates are checked from: the
 * `planningWindow` of its objective, the `calendar` and `dates` of its
 * schedule and the `criticalPath` of its path. */
const Input = z.strictObject({
  country: z.enum(GULF_COUNTRIES),
  planningWindow: z.looseObject({ start: IsoDate, end: IsoDate }),
  calendar: z.looseObject({
    holidays: z.array(z.looseObject({ holiday: z.string(),
      status: z.enum(["announced", "estimate"]),
      dates: z.array(IsoDate).min(1) })),
    ramadan: z.looseObject({ startsAbout: IsoDate }),
    weekendRule: z.array(Day).min(1),
    daysRemoved: z.array(IsoDate),
    announcements: z.array(GulfAnnouncement.omit({ country: true }))
      .optional(),
    opens: z.array(IsoDate).optional(),
  }),
  dates: z.array(z.looseObject({ id: z.string(), start: IsoDate,
    end: IsoDate })),
  criticalPath: z.looseObject({ forecastDate: IsoDate,
    committedDate: IsoDate, gapWorkingDays: z.number().int() }).optional(),
  announcements: z.array(GulfAnnouncement).optional(),
});
export type GulfProjectPlanInput = z.input<typeof Input>;
type Plan = z.infer<typeof Input>;

const opened = (p: Plan, d: string) =>
  p.calendar.opens?.includes(d) ?? false;

/** The facts with the plan's own announcements beside any given. */
const withAnnounced = (p: Plan): Plan => ({ ...p, announcements: [
  ...p.announcements ?? [], ...(p.calendar.announcements ?? [])
    .map((a) => ({ ...a, country: p.country }))] });

function weekFindings(c: GulfCountry, rule: readonly string[], on: string):
  GulfFinding[] {
  const ours = gulfWeekendOn(c, on).map((n) => GULF_WEEKDAY_NAMES[n]!);
  const same = ours.length === rule.length
    && ours.every((d) => rule.includes(d));
  return same ? [] : [gulfFinding("weekend-rule-differs", "warning",
    "calendar.weekendRule", `The plan's weekend (${rule.join(", ")}) is not `
    + `the ${GULF_WEEKS[c].name} week we hold (${ours.join(", ")}): `
    + "correct only if the client's own week is different.")];
}

function holidayFindings(p: Plan, ix: ReturnType<typeof gulfIndexFor>):
  GulfFinding[] {
  if (!ix.ok) return [];
  const out: GulfFinding[] = [];
  const listed = new Set<string>(p.calendar.daysRemoved);
  p.calendar.holidays.forEach((h, i) => h.dates.forEach((d, j) => {
    listed.add(d);
    const at = `calendar.holidays.${i}.dates.${j}`;
    const marks = ix.index.marks.get(d) ?? [];
    if (marks.length === 0) {
      out.push(gulfFinding("holiday-date-unknown", "error", at,
        `${h.holiday}: the date is not a holiday in the rules we hold.`, d));
    } else if (h.status === "announced"
      && !marks.some((m) => m.status !== "estimate")) {
      out.push(gulfFinding("holiday-not-announced", "error", at,
        `${h.holiday}: stated as announced, but only an estimate is held `
        + "(record the announcement or say estimate).", d));
    }
  }));
  const { start, end } = p.planningWindow;
  for (const [d, marks] of ix.index.marks) {
    if (d < start || d > end || listed.has(d) || opened(p, d)) continue;
    if (gulfWeekendOn(p.country, d).includes(gulfWeekday(d)!)) continue;
    const sure = marks.some((m) => m.certain);
    out.push(gulfFinding(sure ? "holiday-missing" : "holiday-window-missing",
      sure ? "error" : "warning", "calendar.holidays", `${marks[0]!.name} `
      + (sure ? "is a day off in the window but is not listed."
        : "may be a day off (lunar window) and is not listed."), d));
  }
  return out;
}

function ramadanFindings(p: Plan): GulfFinding[] {
  const about = p.calendar.ramadan.startsAbout;
  const ev = gulfMovingDates({ country: p.country,
    from: gulfAddDays(about, -20)!, to: gulfAddDays(about, 20)!,
    announcements: p.announcements ?? [] });
  const start = ev.ok ? ev.events.find((e) => e.id === "ramadan-start")
    : undefined;
  const at = "calendar.ramadan.startsAbout";
  if (!start) {
    return [gulfFinding("ramadan-start-not-found", "error", at,
      "No Ramadan begins within 20 days of this date.", about)];
  }
  return about < start.earliest || about > start.latest
    ? [gulfFinding("ramadan-start-outside-window", "error", at,
      `Ramadan is expected ${start.expected} (window ${start.earliest} to `
      + `${start.latest}).`, about)] : [];
}

function taskFindings(p: Plan, ix: ReturnType<typeof gulfIndexFor>):
  GulfFinding[] {
  if (!ix.ok) return [];
  const out: GulfFinding[] = [];
  p.dates.forEach((t, i) => (["start", "end"] as const).forEach((k) => {
    const day = gulfDayIn(ix.index, t[k]);
    if (day.status !== "weekend" && opened(p, t[k])) return;
    const at = `dates.${i}.${k}`;
    if (day.status === "weekend" || day.status === "holiday") {
      out.push(gulfFinding("task-on-day-off", "error", at,
        `Task ${t.id} ${k}s on a day off (${gulfWhy(day)}).`, t[k]));
    } else if (day.status === "uncertain") {
      out.push(gulfFinding("task-in-lunar-window", "warning", at,
        `Task ${t.id} ${k}s on a day that may be off (${gulfWhy(day)}).`,
        t[k]));
    }
  }));
  return out;
}

function gapFindings(p: Plan): GulfFinding[] {
  const c = p.criticalPath;
  if (!c || c.forecastDate === c.committedDate) {
    return c && c.gapWorkingDays !== 0 ? [gulfFinding("gap-differs",
      "error", "criticalPath.gapWorkingDays",
      "The dates are the same, so the gap is 0 working days.")] : [];
  }
  const [from, to] = c.forecastDate < c.committedDate
    ? [c.forecastDate, c.committedDate] : [c.committedDate, c.forecastDate];
  const w = gulfWorkingDays({ country: p.country, from, to,
    include: "end", announcements: p.announcements ?? [],
    daysOff: p.calendar.daysRemoved });
  if (!w.ok) return [];
  // a holiday the client opens on is a working day of theirs
  const own = w.days.off.filter((d) => d.status !== "weekend"
    && opened(p, d.date));
  const sure = own.filter((d) => d.status === "holiday").length;
  const min = w.days.min + own.length;
  const max = w.days.max + sure;
  const n = Math.abs(c.gapWorkingDays);
  return n >= min && n <= max ? [] : [gulfFinding("gap-differs",
    "error", "criticalPath.gapWorkingDays", `The dates are ${min}`
    + (max > min ? ` to ${max}` : "") + ` working days apart, not ${n}.`)];
}

/** Check the dates of a project plan against the Gulf calendar: the
 * week, every listed holiday, holidays missing from the window, the
 * Ramadan start, tasks that start or end on a day off, and the gap in
 * working days between the forecast and the committed date. */
export function gulfCheckProjectPlan(input: GulfProjectPlanInput):
  GulfCheckAnswer {
  const r = Input.safeParse(input);
  if (!r.success) return gulfRefuse("The project plan facts are not valid.");
  const p = withAnnounced(r.data);
  if (p.planningWindow.end < p.planningWindow.start) {
    return gulfRefuse("The planning window ends before it starts.");
  }
  const all = [p.planningWindow.start, p.planningWindow.end,
    ...p.dates.flatMap((t) => [t.start, t.end]),
    ...p.calendar.holidays.flatMap((h) => h.dates),
    ...(p.criticalPath ? [p.criticalPath.forecastDate,
      p.criticalPath.committedDate] : [])];
  const ix = gulfIndexFor(p.country, all, p.announcements,
    p.calendar.daysRemoved);
  if (!ix.ok) return ix;
  return gulfVerdict([...weekFindings(p.country, p.calendar.weekendRule,
    p.planningWindow.start), ...holidayFindings(p, ix), ...ramadanFindings(p),
  ...taskFindings(p, ix), ...gapFindings(p)]);
}
