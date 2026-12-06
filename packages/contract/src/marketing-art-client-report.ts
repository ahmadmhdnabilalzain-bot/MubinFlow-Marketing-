import { z } from "zod";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingPeriod,
  MarketingQuantity,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Measure = z.strictObject({
  name: text(1, 120),
  actual: MarketingQuantity,
  previous: MarketingQuantity.nullable(),
  goal: MarketingQuantity.nullable(),
});

const Insight = z.strictObject({
  headline: text(1, 200),
  detail: marketingProse(1500),
  // TIGHTEN: "what, so what, now what form"
  nowWhat: marketingProse(600).optional(),
});

const ChannelRow = z.strictObject({
  channel: text(1, 120),
  reportedBy: z.enum(["log", "platform", "analytics"]),
  spend: Money.nullable(),
  outcome: MarketingMeasure,
  costPerOutcome: MarketingMeasure.nullable(),
  // TIGHTEN: "spend, outcome, cost per outcome, change, note"
  change: text(1, 120).optional(),
  note: text(1, 300).optional(),
});

const Learning = z.strictObject({
  test: text(1, 200),
  result: text(1, 300),
  decision: text(1, 300),
});

const Recommendation = z.strictObject({
  rank: z.number().int().min(1),
  action: marketingProse(800),
  // TIGHTEN: "Ranked, with owner, cost, expected effect, deadline"
  owner: MarketingOwner.optional(),
  cost: text(1, 200).optional(), // TIGHTEN: same line
  expectedEffect: text(1, 300).optional(), // TIGHTEN: same line
  deadline: IsoDate.optional(), // TIGHTEN: same line
  needsClientDecision: z.boolean().optional(),
});

const Appendix = marketingSection({
  definitions: marketingTable(z.strictObject({
    term: text(1, 80),
    definition: text(1, 400),
  })),
  gaps: z.array(text(1, 300)),
  summary: z.strictObject({
    lang: Lang,
    text: marketingProse(1200),
    gloss: marketingProse(1200).optional(),
  }).optional(),
});

/** The body of the monthly client report, one key per template section. */
export const MarketingClientReportBody = z.strictObject({
  period: MarketingPeriod,
  executiveSummary: marketingTable(marketingProse(500), { min: 1, max: 5 }),
  resultsAgainstGoal: marketingSection({
    measures: marketingTable(Measure, { min: 1 }),
    // TIGHTEN: "Goal, actual, gap, pace; ... comparison basis"
    comparisonBasis: marketingProse(3000).optional(),
    // TIGHTEN: no template field holds this; the example carries it
    notes: marketingProse(1500).optional(),
  }),
  story: marketingTable(Insight, { min: 2, max: 3 }),
  channelPerformance: marketingTable(ChannelRow, { min: 1 }),
  // TIGHTEN: "5. Learnings and tests" is a section of the template
  learnings: marketingTable(Learning).optional(),
  recommendations: marketingTable(Recommendation, { min: 1 }),
  nextMonth: marketingProse(1500),
  appendix: Appendix,
});
export type MarketingClientReportBody =
  z.infer<typeof MarketingClientReportBody>;

/** The whole monthly client report: frame and body. */
export const MarketingClientReport =
  marketingArtifact("client-report", MarketingClientReportBody);
export type MarketingClientReport = z.infer<typeof MarketingClientReport>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_CLIENT_REPORT_SECTIONS = {
  "1. Executive summary": "executiveSummary",
  "2. Results against goal": "resultsAgainstGoal",
  "3. The story of the month": "story",
  "4. Channel performance": "channelPerformance",
  "5. Learnings and tests": "learnings",
  "6. Recommendations and decisions needed": "recommendations",
  "7. Next month": "nextMonth",
  "8. Appendix": "appendix",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_CLIENT_REPORT_HEADER = ["period"] as const;
