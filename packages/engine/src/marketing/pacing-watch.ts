// The pacing watch (owner rule 4wk): while a period runs, the figures so
// far are set against the previous period at the same day. A figure
// behind by more than the margin adds a corrective step to the plan
// before the period ends: more of the formats that won, rework of the
// format that lost, a boost of a winner (only within the ads cap). The
// step is recorded and told to the client in plain words.
import type { MarketingDayFigure } from "@payroll/contract";
import { marketingActualRate, marketingAddDays } from "./figures-path";

type DayLike = Parameters<typeof marketingActualRate>[0][number];

/** Behind when the figure so far is below the previous period's, at the
 * same day, by more than this share. */
export const PACING_MARGIN = 0.15;
/** Days read so far before pacing is judged. */
export const PACING_MIN_DAYS = 4;

export type PeriodPacingState = "behind" | "on-pace"
  | "not-judged";
export type PeriodPacing = { figure: MarketingDayFigure;
  state: PeriodPacingState; sofar: number | null;
  previous: number | null; behindBy: number | null;
  elapsed: number; why: string };

const daysIn = (a: string, b: string) => Math.round((Date.parse(b)
  - Date.parse(a)) / 86_400_000) + 1;

/** The period that began `periodStart` (`length` days), judged on
 * `today` against the same days of the period before. */
export function marketingPeriodPacing(days: readonly DayLike[],
  figure: MarketingDayFigure, periodStart: string, length: number,
  today: string, margin = PACING_MARGIN): PeriodPacing {
  const elapsed = Math.min(length, daysIn(periodStart, today));
  const prevFrom = marketingAddDays(periodStart, -length);
  const prevTo = marketingAddDays(prevFrom, elapsed - 1);
  const min = PACING_MIN_DAYS;
  const a = marketingActualRate(days, figure, periodStart, today, min);
  const b = marketingActualRate(days, figure, prevFrom, prevTo, min);
  const none = (why: string): PeriodPacing => ({ figure, state: "not-judged",
    sofar: a.value, previous: b.value, behindBy: null, elapsed, why });
  if (a.value === null) return none(`Not judged: ${a.why}.`);
  if (b.value === null || b.value === 0) {
    return none(`Not judged: the previous period gives no figure to `
      + `compare at day ${elapsed}.`);
  }
  const behindBy = (b.value - a.value) / b.value;
  const behind = behindBy > margin;
  return { figure, state: behind ? "behind" : "on-pace", sofar: a.value,
    previous: b.value, behindBy: behind ? behindBy : null, elapsed,
    why: `At day ${elapsed}: ${a.value} so far, ${b.value} in the previous `
      + `period at the same day (margin ${Math.round(margin * 100)}%).` };
}

export type StepKind = "more-of-winning-format" | "rework-losing-format"
  | "boost-winner" | "review-plan";
export type PlanStep = { kind: StepKind; about: string; words: string };
export type PeriodPacingRecord = { platform: string; figure: MarketingDayFigure;
  periodStart: string; periodEnd: string; raisedOn: string;
  behindBy: number; steps: PlanStep[]; held: string[];
  clientWords: string };

export type PeriodPacingFacts = {
  platform: string; periodStart: string; length: number; today: string;
  winningFormats: string[]; losingFormats: string[];
  winnerPost?: string; adsCapLeft: number | null };

/** The corrective record for a figure behind its pace; null when it is
 * not behind or the period has already ended (a step must come before
 * the period ends). A boost is held, and said so, when the ads cap is
 * spent or unknown. */
export function marketingCorrectivePlan(p: PeriodPacing, f: PeriodPacingFacts):
  PeriodPacingRecord | null {
  const end = marketingAddDays(f.periodStart, f.length - 1);
  if (p.state !== "behind" || p.behindBy === null || f.today >= end) {
    return null;
  }
  const steps: PlanStep[] = []; const held: string[] = [];
  for (const x of f.winningFormats.slice(0, 2)) steps.push({
    kind: "more-of-winning-format", about: x,
    words: `Make more of the ${x} format, which did best.` });
  for (const x of f.losingFormats.slice(0, 1)) steps.push({
    kind: "rework-losing-format", about: x,
    words: `Rework the ${x} format, which did worst.` });
  if (f.winnerPost && (f.adsCapLeft ?? 0) > 0) steps.push({
    kind: "boost-winner", about: f.winnerPost,
    words: `Boost the best post (${f.winnerPost}) within the ads limit.` });
  else if (f.winnerPost) held.push(`boost of ${f.winnerPost}: the ads `
    + 'limit leaves no room or is not known; nothing is spent');
  // with no format known to have won or lost, the plan itself is reviewed
  if (steps.length === 0) steps.push({ kind: "review-plan",
    about: p.figure, words: `Review this month's plan for ${p.figure}.` });
  const pct = Math.round(p.behindBy * 100);
  return { platform: f.platform, figure: p.figure,
    periodStart: f.periodStart, periodEnd: end, raisedOn: f.today,
    behindBy: p.behindBy, steps, held,
    clientWords: `Your ${p.figure} on ${f.platform} is ${pct}% behind `
      + `the previous period at the same day. We have added: ${steps
        .map((s) => s.words).join(' ')} `
      + `${held.length ? 'One boost is held back because of the ads limit. '
        : ''}This is done before the period ends.` };
}

/** The weekly message's lines for the records raised, in plain words;
 * one line saying all is on pace when there are none. */
export function marketingWeeklyPacingText(
  records: readonly PeriodPacingRecord[]): string {
  return records.length === 0
    ? "Every figure is on pace with the previous period."
    : records.map((r) => r.clientWords).join("\n");
}

type DaysByPlatform = ReadonlyMap<string, readonly Parameters<
  typeof marketingActualRate>[0][number][]>;
export type PacingInput = {
  days: DaysByPlatform; startsOn: string; today: string;
  /** Posts judged ahead or behind, with the kind of post. */
  posts: readonly { kind: string; verdict: string }[];
  adsCapLeft: number | null; figures: readonly MarketingDayFigure[] };

/** The latest 30-day cycle of the chosen targets that has begun. */
export function marketingPacingCycle(startsOn: string, today: string):
  string | null {
  if (startsOn === "" || today < startsOn) return null;
  let s = startsOn;
  while (marketingAddDays(s, 30) <= today) s = marketingAddDays(s, 30);
  return s;
}

/** Every corrective record due on `today`, for every platform and
 * figure: the one computation the dashboard and the clock's job share. */
export function marketingPacingRecords(i: PacingInput):
  PeriodPacingRecord[] {
  const start = marketingPacingCycle(i.startsOn, i.today);
  if (start === null) return [];
  const kinds = (v: string) => [...new Set(i.posts.filter((p) =>
    p.verdict === v).map((p) => p.kind))];
  const out: PeriodPacingRecord[] = [];
  for (const [platform, days] of i.days) {
    for (const f of i.figures) {
      const p = marketingPeriodPacing(days, f, start, 30, i.today);
      const r = marketingCorrectivePlan(p, { platform, periodStart: start,
        length: 30, today: i.today, winningFormats: kinds("ahead"),
        losingFormats: kinds("behind"), adsCapLeft: i.adsCapLeft });
      if (r) out.push(r);
    }
  }
  return out;
}

export type ChannelFigures = { period: string; channel: string;
  metrics: Record<string, number> };

/** Each platform's figures for the 30-day cycle that began `start` and
 * the one before it, as rates per 30 days, read from the same daily
 * readings the dashboard reads (one source). A figure with too few days
 * read is left out, never zero. The period is the cycle's first month. */
export function marketingChannelFigures(days: DaysByPlatform,
  figures: readonly MarketingDayFigure[], start: string): ChannelFigures[] {
  const out: ChannelFigures[] = [];
  for (const [channel, d] of days) {
    for (const from of [marketingAddDays(start, -30), start]) {
      const metrics: Record<string, number> = {};
      for (const f of figures) {
        const r = marketingActualRate(d, f, from,
          marketingAddDays(from, 29), PACING_MIN_DAYS);
        if (r.value !== null) metrics[f] = r.value;
      }
      if (Object.keys(metrics).length > 0) out.push({
        period: from.slice(0, 7), channel, metrics });
    }
  }
  return out;
}
