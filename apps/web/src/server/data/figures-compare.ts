// This period beside the previous one, and the pacing watch (4wk), laid
// out for the screen. The comparison, the pacing and the plan steps are
// the engine's (`period-compare`, `pacing-watch`); this file only reads
// them over the client's days and posts. Nothing is made up: a figure
// with too few days read is listed as not compared, with the minimum.
import { MARKETING_DAY_FIGURES, type MarketingDayFigure }
  from "@payroll/contract";
import {
  marketingChangeTone, marketingComparePeriods, marketingPacingRecords,
  marketingSeasonsOver,
} from "@payroll/engine/marketing";
import type { CompareCard, PacingCard, Span } from "../../client/figures";
import { dayPlus, type Loaded } from "./figures-load";

const hasData = (l: Loaded, platform: string, f: MarketingDayFigure,
  from: string) => (l.days.get(platform) ?? []).some((d) => d.state
  === "read" && d.day >= from && typeof d.figures?.[f] === "number");

/** The seasons the compared days touch, where a figure moved. */
const seasonsOf = (direction: CompareCard["direction"],
  now: { from: string; to: string }): CompareCard["seasons"] =>
  direction === "rose" || direction === "fell"
    ? marketingSeasonsOver(now.from, now.to).map((s) => ({ id: s.id,
      days: s.days, estimate: s.estimate })) : [];

/** Each figure with data, per platform: now beside before. */
export function compareCards(l: Loaded, today: string,
  span: Span): CompareCard[] {
  const from = dayPlus(today, 1 - 2 * span);
  const out: CompareCard[] = [];
  for (const [platform, days] of l.days) {
    for (const f of MARKETING_DAY_FIGURES) {
      if (!hasData(l, platform, f, from)) continue;
      const c = marketingComparePeriods(days, f, today, span);
      out.push({ platform, figure: f, length: span,
        direction: c.direction, tone: marketingChangeTone(c.direction),
        now: c.now.value, previous: c.previous.value, change: c.change,
        changePct: c.changePct, daysNow: c.now.days,
        daysPrevious: c.previous.days, minDays: c.minDays,
        seasons: seasonsOf(c.direction, c.now) });
    }
  }
  return out;
}

/** The corrective steps for figures behind the previous period at the
 * same day, before the period ends: the engine's one computation. The
 * ads cap is not read here, so a boost is always held and said so. */
export function pacingCards(l: Loaded, today: string): PacingCard[] {
  const kind = new Map(l.marks.map((m) => [m.post, m.kind]));
  const posts = l.judgements.flatMap((j) => kind.has(j.post)
    ? [{ kind: kind.get(j.post)!, verdict: j.verdict }] : []);
  return marketingPacingRecords({ days: l.days, startsOn: l.startsOn,
    today, posts, adsCapLeft: null, figures: MARKETING_DAY_FIGURES })
    .map((r) => ({ platform: r.platform, figure: r.figure,
      raisedOn: r.raisedOn, periodEnd: r.periodEnd,
      behindPct: Math.round(r.behindBy * 100), words: r.clientWords,
      held: r.held }));
}
