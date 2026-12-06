import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import { MarketingUnit, marketingProse } from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Measure = z.strictObject({
  name: text(1, 120),
  unit: MarketingUnit,
  actual: z.number(),
  previous: z.number().nullable(),
  goal: z.number().nullable(),
});

const Insight = z.strictObject({
  headline: text(1, 200),
  detail: marketingProse(1500),
  nowWhat: marketingProse(600).optional(),
});

const ChannelRow = z.strictObject({
  channel: text(1, 120),
  reportedBy: z.enum(["log", "platform", "analytics"]),
  spend: z.number().nullable(),
  outcome: z.number(),
  costPerOutcome: z.number().nullable(),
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
  owner: text(1, 80).optional(),
  cost: text(1, 200).optional(),
  expectedEffect: text(1, 300).optional(),
  deadline: IsoDate.optional(),
  needsClientDecision: z.boolean().optional(),
});

const Appendix = z.strictObject({
  definitions: z.array(z.strictObject({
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
  period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  executiveSummary: z.array(marketingProse(500)).min(1).max(5),
  resultsAgainstGoal: z.strictObject({
    measures: z.array(Measure).min(1),
    comparisonBasis: marketingProse(3000).optional(),
    notes: marketingProse(1500).optional(),
  }),
  story: z.array(Insight).min(1).max(3),
  channelPerformance: z.array(ChannelRow).min(1),
  learnings: z.array(Learning).optional(),
  recommendations: z.array(Recommendation).min(1),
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
