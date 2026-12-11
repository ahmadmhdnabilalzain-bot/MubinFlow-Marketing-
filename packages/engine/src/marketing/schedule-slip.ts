// Slip forecast: from a plan and what is done so far, the forecast end
// date, the gap to the committed date in working days, and how much of
// the project buffer is used. Source read (2026-12-10): the
// `status-report` template of this repository ("Overall": committed
// date, forecast date, gap in working days, p85 date, buffer size, used,
// percent consumed, percent of path done). The forecast scales the
// work left by the overrun seen on finished tasks (actual days over
// planned days, never below 1 unless `allowFaster`).
import {
  MARKETING_GULF_CALENDAR, marketingAddWorkingDays,
  marketingLastWorkingDay, marketingScheduleRefuse,
  marketingWorkingDaysBetween,
} from "./schedule-days";
import type {
  MarketingCalendar, MarketingScheduleRefusal,
} from "./schedule-days";
import { marketingPercentile } from "./agency-stats";
import { marketingTimes } from "./schedule-core";
import type { MarketingScheduleTask } from "./schedule-core";

/** A task with what has happened: days worked so far, and whether it
 * is finished (then `spent` is its actual days). */
export type MarketingProgressTask = MarketingScheduleTask & {
  spent: number; finished: boolean;
};

export type MarketingSlip = {
  ok: true; forecastDate: string; p85Date?: string;
  gapWorkingDays: number; overrunRatio: number;
  bufferDays: number; bufferUsedDays: number;
  percentConsumed: number; percentPathDone: number;
};

const round1 = (n: number) => Math.round(n * 10) / 10;

const ratios = (tasks: readonly MarketingProgressTask[]) => tasks
  .filter((t) => t.finished && t.days > 0).map((t) => t.spent / t.days);

/** Days of work left on the critical path of what is left, with the
 * work scaled by `ratio`. */
function remaining(tasks: readonly MarketingProgressTask[], ratio: number) {
  const open = tasks.filter((t) => !t.finished).map((t) => ({
    id: t.id, days: Math.max(t.days * ratio - t.spent, 0),
    after: t.after.filter((a) => !tasks.find((x) => x.id === a)?.finished),
  }));
  return marketingTimes(open);
}

/** Forecasts the end. `today` is the day of the report; `committed`
 * the date promised; `bufferDays` the buffer inside the plan. */
export function marketingSlipForecast(input: {
  tasks: readonly MarketingProgressTask[]; today: string;
  committed: string; bufferDays: number; calendar?: MarketingCalendar;
  allowFaster?: boolean; usedAtLastReport?: number;
}): MarketingSlip | MarketingScheduleRefusal {
  const cal = input.calendar ?? MARKETING_GULF_CALENDAR;
  if (!(input.bufferDays >= 0) || !input.tasks.length) {
    return marketingScheduleRefuse("bad-input",
      "A forecast needs tasks and a buffer of zero days or more.");
  }
  const seen = ratios(input.tasks);
  const mean = seen.length === 0 ? 1
    : seen.reduce((a, b) => a + b, 0) / seen.length;
  const ratio = input.allowFaster ? mean : Math.max(mean, 1);
  const left = remaining(input.tasks, ratio);
  if (!left.ok) return left;
  const day0 = marketingLastWorkingDay(input.today, cal);
  if (day0 === null) {
    return marketingScheduleRefuse("bad-date", "Today is not a date.");
  }
  const end = (len: number) => len === 0 ? day0
    : marketingAddWorkingDays(day0, len, cal)!;
  const forecastDate = end(Math.ceil(left.length));
  const gap = marketingWorkingDaysBetween(input.committed, forecastDate,
    cal);
  if (gap === null) {
    return marketingScheduleRefuse("bad-date", "A date is not a date.");
  }
  return finish(input, { forecastDate, gap, ratio, seen, day0, end });
}

function finish(input: Parameters<typeof marketingSlipForecast>[0], w: {
  forecastDate: string; gap: number; ratio: number; seen: number[];
  day0: string; end: (n: number) => string;
}): MarketingSlip {
  const total = input.tasks.reduce((s, t) => s + t.days, 0);
  const done = input.tasks.reduce(
    (s, t) => s + (t.finished ? t.days : 0), 0);
  const used = Math.min(Math.max(w.gap, 0), input.bufferDays);
  const p85 = marketingPercentile(w.seen, 0.85);
  const out: MarketingSlip = { ok: true, forecastDate: w.forecastDate,
    gapWorkingDays: w.gap, overrunRatio: Math.round(w.ratio * 100) / 100,
    bufferDays: input.bufferDays, bufferUsedDays: used,
    percentConsumed: input.bufferDays === 0 ? (w.gap > 0 ? 100 : 0)
      : round1((100 * Math.min(Math.max(w.gap, 0), input.bufferDays))
        / input.bufferDays),
    percentPathDone: total === 0 ? 0 : round1(100 * done / total) };
  if (p85 !== null && p85 > w.ratio) {
    const more = remaining(input.tasks, Math.max(p85, 1));
    if (more.ok) out.p85Date = w.end(Math.ceil(more.length));
  }
  return out;
}
