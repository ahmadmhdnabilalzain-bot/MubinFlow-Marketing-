import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingGulfTime,
  MarketingMeasure,
  MarketingQuantity,
  MarketingWeek,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const ScoreRow = z.strictObject({
  kpi: text(1, 120),
  thisWeek: MarketingQuantity,
  comparison: MarketingQuantity,
  change: text(1, 40),
  targetOrPace: text(1, 300),
  status: z.enum(["on-pace", "watch", "act", "no-reliable-change"]),
  source: text(1, 120),
});

const Finding = z.strictObject({
  what: marketingProse(800),
  cause: marketingProse(800),
  confidence: z.enum(["confirmed", "probable", "possible"]),
  soWhat: marketingProse(500),
});

const Driver = z.strictObject({
  driver: text(1, 80),
  change: MarketingMeasure,
});

const Recommendation = z.strictObject({
  rank: z.number().int().min(1),
  action: marketingProse(500),
  owner: MarketingAgentId,
  impact: Money,
  period: z.number().int().min(0),
  kind: z.enum(["saving", "revenue", "none"]),
  effort: z.number().positive(),
  confidence: z.number().min(0).max(1),
  due: IsoDate,
  signal: text(1, 200),
});

const Caveat = z.strictObject({
  caveat: marketingProse(500),
  size: marketingKnown(text(1, 200)),
});

const score = (r: z.infer<typeof Recommendation>) =>
  (Number(r.impact) * r.confidence) / r.effort;

const Body = z.strictObject({
  period: MarketingWeek,
  verdict: marketingSection({
    summary: marketingProse(800),
    dataPulledAt: MarketingGulfTime,
    comparisonBasis: text(1, 300),
  }),
  scorecard: marketingTable(ScoreRow, { min: 1 }),
  whatChangedAndWhy: marketingSection({
    findings: marketingTable(Finding, { min: 1, max: 3 }),
    bridge: z.strictObject({
      total: MarketingMeasure,
      drivers: marketingTable(Driver, { min: 1 }),
    }),
  }),
  recommendations: marketingTable(Recommendation, { min: 1 }),
  dataCaveats: marketingTable(Caveat, { min: 1 }),
});

/** The body of the weekly performance analysis, one key per section. */
export const MarketingPerformanceReportBody = Body.superRefine((b, ctx) => {
  const { total, drivers } = b.whatChangedAndWhy.bridge;
  const sum = drivers.reduce((s, d) => s + d.change.value, 0);
  if (Math.abs(sum - total.value) > 0.005) {
    ctx.addIssue({
      code: "custom",
      path: ["whatChangedAndWhy", "bridge", "total", "value"],
      message: "the drivers of the bridge sum to the total change",
    });
  }
  let prev = Infinity;
  b.recommendations.forEach((r, i) => {
    if (r.rank !== i + 1) {
      ctx.addIssue({ code: "custom", path: ["recommendations", i, "rank"],
        message: "ranks run 1, 2, 3 in order" });
    }
    if (score(r) > prev + 1e-9) {
      ctx.addIssue({ code: "custom", path: ["recommendations", i, "impact"],
        message: "ranked by impact times confidence over effort" });
    }
    prev = score(r);
  });
});
export type MarketingPerformanceReportBody =
  z.infer<typeof MarketingPerformanceReportBody>;

/** The whole weekly performance analysis: frame and body. */
export const MarketingPerformanceReport =
  marketingArtifact("performance-report", MarketingPerformanceReportBody);
export type MarketingPerformanceReport =
  z.infer<typeof MarketingPerformanceReport>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_PERFORMANCE_REPORT_SECTIONS = {
  "Verdict": "verdict",
  "Scorecard": "scorecard",
  "What changed and why": "whatChangedAndWhy",
  "Recommendations": "recommendations",
  "Data caveats": "dataCaveats",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_PERFORMANCE_REPORT_HEADER = ["period"] as const;
