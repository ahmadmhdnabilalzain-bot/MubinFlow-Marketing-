// The document check: every figure the written report states is set
// against the figure code worked out from the readings. The agent's own
// arithmetic is not trusted; each figure that differs is named with
// what was written and what the readings give.
import type {
  MarketingSocialPlatformWeek, MarketingSocialReportFigure,
} from "./social-report-types";

export const MARKETING_SOCIAL_CLAIM_MEASURES = ["total", "perDay", "daysRead",
  "base", "changePct"] as const;
export type MarketingSocialClaimMeasure =
  (typeof MARKETING_SOCIAL_CLAIM_MEASURES)[number];

/** One figure as the written report states it. */
export type MarketingSocialClaim = { platform: string;
  figure: MarketingSocialReportFigure;
  measure: MarketingSocialClaimMeasure; value: number };

export type MarketingSocialDifference = { platform: string;
  figure: MarketingSocialReportFigure; measure: MarketingSocialClaimMeasure;
  written: number; computed: number | null; why: string };

/** Per cent and rates are written to one or two places; a count must
 * match exactly. */
const TOLERANCE: Record<MarketingSocialClaimMeasure, number> = { total: 0,
  daysRead: 0, perDay: 0.05, base: 0.05, changePct: 0.1 };

function computedOf(w: MarketingSocialPlatformWeek, c: MarketingSocialClaim):
  { value: number | null; why: string } {
  const f = w.figures[c.figure];
  if (c.measure === "daysRead") return { value: w.daysRead, why: "" };
  if (!w.enough) return { value: null, why: `only ${w.daysRead} days of `
    + `${w.week} were read, so no figure is given` };
  if (!f) return { value: null, why: "the readings hold no such figure" };
  if (f.state === "not-given") return { value: null, why: f.why };
  if (c.measure === "total") return { value: f.total, why: "" };
  if (c.measure === "perDay") return { value: f.rate, why: "" };
  if (c.measure === "base") return f.base ? { value: f.base.rate, why: "" }
    : { value: null, why: "no base of the client's own weeks is given" };
  return f.change.pct === null ? { value: null, why: f.change.why }
    : { value: f.change.pct, why: "" };
}

/** Compares the written report's figures with the computed weeks.
 * `ok` is true only when every claim matches and none is unfounded. */
export function marketingSocialReportCheck(weeks: MarketingSocialPlatformWeek[],
  claims: MarketingSocialClaim[]): { ok: boolean; checked: number;
  differs: MarketingSocialDifference[] } {
  const differs: MarketingSocialDifference[] = [];
  for (const c of claims) {
    const w = weeks.find((x) => x.platform === c.platform);
    if (!w) {
      differs.push({ platform: c.platform, figure: c.figure,
        measure: c.measure, written: c.value, computed: null,
        why: `no readings of ${c.platform} are held for this week` });
      continue;
    }
    const { value, why } = computedOf(w, c);
    if (value !== null && Math.abs(value - c.value)
      <= TOLERANCE[c.measure] + 1e-9) continue;
    differs.push({ platform: c.platform, figure: c.figure,
      measure: c.measure, written: c.value, computed: value,
      why: value === null ? why : `the readings give ${value}` });
  }
  return { ok: differs.length === 0, checked: claims.length, differs };
}

/** The refusal line for a check that failed, naming each figure. */
export const marketingSocialReportCheckLine = (r: ReturnType<
  typeof marketingSocialReportCheck>) => r.differs.map((d) =>
  `${d.platform} ${d.figure} ${d.measure}: written ${d.written}, `
  + `${d.computed === null ? "not given" : `readings ${d.computed}`}`
  + ` (${d.why})`).join("; ");
