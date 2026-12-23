// Agency flow: lead time, cycle time, throughput, work in progress,
// first-attempt share, rework and release queue age, computed from the
// items the task log gives. Source read (2026-12-10): the
// `flow-metrics` framework and `ops-review` template of this
// repository (definitions, working days, "too few" under ten items,
// Little's Law cross-check). Not computed here: flow efficiency (needs
// touch time the logs do not hold) and agent run success (needs run
// outcomes). Pure: the period and the calendar come in.
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import type { MarketingItem } from "./agency-items";
import {
  MARKETING_MIN_ITEMS, marketingGulfDays, marketingMean, marketingMedian,
  marketingPercentile, marketingRound1,
} from "./agency-stats";
import {
  MARKETING_GULF_CALENDAR, marketingDayTime, marketingIsWorkingDay,
  marketingWorkingDaysBetween,
} from "./schedule-days";
import type { MarketingCalendar } from "./schedule-days";

/** A span of days, or "too few" when under ten items back it. */
export type MarketingSpanStats = { n: number } & (
  | { enough: true; mean: number; median: number; p85: number }
  | { enough: false });

export type MarketingFlowFigures = {
  ok: true; workingDays: number; finished: number;
  leadTime: MarketingSpanStats; cycleTime: MarketingSpanStats;
  throughputPerWeek: number; wip: number;
  firstAttemptShare: number | null; firstPassYield: number | null;
  reworkRate: number | null; reworked: number; enteredReview: number;
  releaseQueueAge: number | null; queued: number;
  littles: { wip: number; throughputTimesLeadTime: number | null };
};

const date = (t: string) => t.slice(0, 10);
const inside = (t: string | undefined, from: string, to: string) =>
  t !== undefined && date(t) >= from && date(t) <= to;

function stats(days: number[]): MarketingSpanStats {
  if (days.length < MARKETING_MIN_ITEMS) {
    return { n: days.length, enough: false };
  }
  return { n: days.length, enough: true,
    mean: marketingRound1(marketingMean(days)!),
    median: marketingMedian(days)!,
    p85: marketingPercentile(days, 0.85)! };
}

const diffs = (items: MarketingItem[], key: "created" | "started",
  cal: MarketingCalendar) => items.flatMap((i) => {
  const d = i[key] === undefined || i.done === undefined ? null
    : marketingGulfDays(i[key]!, i.done, cal);
  return d === null ? [] : [d];
});

/** The working days of the period, first and last day included. */
function periodDays(from: string, to: string, cal: MarketingCalendar) {
  const out: string[] = [];
  for (let t = marketingDayTime(from)!; t <= marketingDayTime(to)!;
    t += 86_400_000) {
    const d = new Date(t).toISOString().slice(0, 10);
    if (marketingIsWorkingDay(d, cal)) out.push(d);
  }
  return out;
}

/** Items started and not finished or cancelled at the end of a day. */
const openOn = (items: MarketingItem[], day: string) => items.filter(
  (i) => i.started !== undefined && date(i.started) <= day && !i.cancelled
    && (i.done === undefined || date(i.done) > day)).length;

/** The flow figures of a period (`from` and `to` are dates). */
export function marketingFlowFigures(input: {
  items: readonly MarketingItem[]; from: string; to: string;
  calendar?: MarketingCalendar;
}): MarketingFlowFigures | MarketingRefusal<"bad-period"> {
  const cal = input.calendar ?? MARKETING_GULF_CALENDAR;
  if (marketingDayTime(input.from) === null
    || marketingDayTime(input.to) === null || input.to < input.from) {
    return marketingRefuse("bad-period",
      "The period needs a first and a last date, in order.");
  }
  const days = periodDays(input.from, input.to, cal);
  const live = input.items.filter((i) => !i.cancelled);
  const done = live.filter((i) => inside(i.done, input.from, input.to));
  const lead = diffs(done, "created", cal);
  const wip = days.length === 0 ? 0 : marketingRound1(
    days.reduce((s, d) => s + openOn([...live], d), 0) / days.length);
  const perWeek = days.length === 0 ? 0
    : marketingRound1(done.length / (days.length / 5));
  const rest = review(live, input.from, input.to);
  const queue = live.filter((i) => i.signedOff !== undefined
    && (i.done === undefined || date(i.done) > input.to)
    && date(i.signedOff) <= input.to);
  const ages = queue.map((i) => marketingWorkingDaysBetween(
    date(i.signedOff!), input.to, cal)!);
  return { ok: true, workingDays: days.length, finished: done.length,
    leadTime: stats(lead), cycleTime: stats(diffs(done, "started", cal)),
    throughputPerWeek: perWeek, wip, ...rest,
    releaseQueueAge: ages.length === 0 ? null
      : marketingRound1(marketingMean(ages)!), queued: queue.length,
    littles: { wip, throughputTimesLeadTime: lead.length === 0
      || days.length === 0 ? null : marketingRound1(
        (done.length / days.length) * marketingMean(lead)!) } };
}

/** First-attempt share (of finished items) and first-pass yield (of
 * items that entered review), as percents to one decimal. */
function review(live: MarketingItem[], from: string, to: string) {
  const fin = live.filter((i) => inside(i.done, from, to));
  const entered = live.filter((i) => inside(i.reviewIn, from, to));
  const pct = (n: number, d: number) =>
    d === 0 ? null : marketingRound1((100 * n) / d);
  const bad = entered.filter((i) => i.rework).length;
  return {
    firstAttemptShare: pct(fin.filter((i) => !i.rework).length, fin.length),
    firstPassYield: pct(entered.length - bad, entered.length),
    reworkRate: pct(bad, entered.length), reworked: bad,
    enteredReview: entered.length };
}
