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
  | "boost-winner";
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
  const pct = Math.round(p.behindBy * 100);
  return { platform: f.platform, figure: p.figure,
    periodStart: f.periodStart, periodEnd: end, raisedOn: f.today,
    behindBy: p.behindBy, steps, held,
    clientWords: `Your ${p.figure} on ${f.platform} is ${pct}% behind `
      + `the previous period at the same day. We have added: ${steps
        .map((s) => s.words).join(' ') || 'a review of the plan'} `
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
