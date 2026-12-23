// Back-scheduling: from a due date, the latest day each task may
// start and finish, the day the plan must start, the critical path
// and the near-critical tasks. Source read (2026-12-10): the
// `project-plan` template ("Critical path and buffers"): chains of
// task ids, total working days, end date, near-critical tasks with
// their slack. Pure: the calendar and the due date come in.
import {
  MARKETING_GULF_CALENDAR, marketingAddWorkingDays, marketingCalendarOk,
  marketingDayTime, marketingHolidaysWithin, marketingLastWorkingDay,
  marketingScheduleRefuse,
} from "./schedule-days";
import type { MarketingPublicHoliday } from "./schedule-holidays";
import type {
  MarketingCalendar, MarketingScheduleRefusal,
} from "./schedule-days";
import { marketingTimes } from "./schedule-core";
import type {
  MarketingScheduleTask, MarketingTimed,
} from "./schedule-core";

/** One task placed on the calendar. A milestone has start = end. */
export type MarketingPlaced = {
  id: string; start: string; end: string; float: number;
  latestStart: string; latestEnd: string; critical: boolean;
};

export type MarketingBackPlan = {
  ok: true; startBy: string; dueOn: string; totalWorkingDays: number;
  placed: MarketingPlaced[]; critical: string[];
  chains: string[][]; nearCritical: { tasks: string[]; slackDays: number };
  /** Holidays left out of the plan; an estimate is not yet announced. */
  publicHolidays: MarketingPublicHoliday[];
};

const last = (t: MarketingTimed, key: "ef" | "lf") =>
  Math.max(t[key] - 1, 0);

/** Every critical task, in order, split into chains of linked tasks. */
function chainsOf(tasks: readonly MarketingScheduleTask[],
  critical: ReadonlySet<string>): string[][] {
  const kept = tasks.filter((t) => critical.has(t.id));
  const starts = kept.filter((t) => !t.after.some((a) => critical.has(a)));
  const next = (id: string) => kept.filter((t) => t.after.includes(id));
  const walk = (id: string): string[][] => {
    const n = next(id);
    return n.length === 0 ? [[id]]
      : n.flatMap((s) => walk(s.id).map((c) => [id, ...c]));
  };
  return starts.flatMap((s) => walk(s.id));
}

/** Schedules back from a due date: the due date is the last working
 * day of the plan (a day that is not working moves to the one before).
 * `nearBy` is the float, in working days, that counts as near. */
export function marketingBackSchedule(input: {
  tasks: readonly MarketingScheduleTask[]; due: string;
  calendar?: MarketingCalendar; nearBy?: number;
}): MarketingBackPlan | MarketingScheduleRefusal {
  const cal = input.calendar ?? MARKETING_GULF_CALENDAR;
  if (marketingDayTime(input.due) === null) {
    return marketingScheduleRefuse("bad-date", "The due date is not a date.");
  }
  if (!marketingCalendarOk(cal)) {
    return marketingScheduleRefuse("bad-calendar",
      "The calendar leaves no working day, or lists a date wrongly.");
  }
  const r = marketingTimes(input.tasks);
  if (!r.ok) return r;
  const anchor = marketingLastWorkingDay(input.due, cal)!;
  const day = (off: number) => marketingAddWorkingDays(anchor,
    off - Math.max(r.length - 1, 0), cal)!;
  const placed = r.timed.map((t): MarketingPlaced => {
    // a milestone falls on the day its work ends, not the day after
    const from = (at: number, to: number) => t.days === 0 ? to : at;
    return { id: t.id, start: day(from(t.es, last(t, "ef"))),
      end: day(last(t, "ef")), float: t.float,
      latestStart: day(from(t.ls, last(t, "lf"))),
      latestEnd: day(last(t, "lf")),
      critical: t.float === 0 && t.days > 0 };
  });
  const critical = placed.filter((p) => p.critical).map((p) => p.id);
  const near = input.nearBy ?? 2;
  const nearList = r.timed.filter(
    (t) => t.float > 0 && t.float <= near && t.days > 0);
  return { ok: true, startBy: day(0), dueOn: anchor,
    publicHolidays: marketingHolidaysWithin(day(0), input.due, cal),
    totalWorkingDays: r.length, placed, critical,
    chains: chainsOf(input.tasks, new Set(critical)),
    nearCritical: { tasks: nearList.map((t) => t.id),
      slackDays: Math.min(near, ...nearList.map((t) => t.float)) } };
}
