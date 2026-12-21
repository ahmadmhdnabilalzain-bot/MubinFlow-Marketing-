// This period beside the previous one, and the pacing watch (4wk), laid
// out for the screen. The comparison, the pacing and the plan steps are
// the engine's (`period-compare`, `pacing-watch`); this file only reads
// them over the client's days and posts. Nothing is made up: a figure
// with too few days read is listed as not compared, with the minimum.
import { MARKETING_DAY_FIGURES, type MarketingDayFigure }
  from "@payroll/contract";
import {
  marketingAddDays, marketingChangeTone, marketingComparePeriods,
  marketingCorrectivePlan, marketingPeriodPacing,
} from "@payroll/engine/marketing";
import type { CompareCard, PacingCard, Span } from "../../client/figures";
import { dayPlus, type Loaded } from "./figures-load";

const hasData = (l: Loaded, platform: string, f: MarketingDayFigure,
  from: string) => (l.days.get(platform) ?? []).some((d) => d.state
  === "read" && d.day >= from && typeof d.figures?.[f] === "number");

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
        daysPrevious: c.previous.days, minDays: c.minDays });
    }
  }
  return out;
}

/** The latest 30-day cycle of the chosen targets that has begun. */
function periodStart(startsOn: string, today: string): string | null {
  if (startsOn === "" || today < startsOn) return null;
  let s = startsOn;
  while (marketingAddDays(s, 30) <= today) s = marketingAddDays(s, 30);
  return s;
}

/** The kinds of posts judged ahead and behind (what won and lost). */
function formatsOf(l: Loaded) {
  const kind = new Map(l.marks.map((m) => [m.post, m.kind]));
  const by = (v: string) => [...new Set(l.judgements.filter((j) =>
    j.verdict === v).flatMap((j) => kind.get(j.post) ?? []))];
  return { win: by("ahead"), lose: by("behind") };
}

/** The corrective steps for figures behind the previous period at the
 * same day, before the period ends. The ads cap is not read here, so a
 * boost is always held and said so. */
export function pacingCards(l: Loaded, today: string): PacingCard[] {
  const start = periodStart(l.startsOn, today);
  if (start === null) return [];
  const { win, lose } = formatsOf(l);
  const out: PacingCard[] = [];
  for (const [platform, days] of l.days) {
    for (const f of MARKETING_DAY_FIGURES) {
      const p = marketingPeriodPacing(days, f, start, 30, today);
      const r = marketingCorrectivePlan(p, { platform, periodStart: start,
        length: 30, today, winningFormats: win, losingFormats: lose,
        adsCapLeft: null });
      if (r) out.push({ platform, figure: f, raisedOn: r.raisedOn,
        periodEnd: r.periodEnd, behindPct: Math.round(r.behindBy * 100),
        words: r.clientWords, held: r.held });
    }
  }
  return out;
}
