import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingBudgetLine,
  MarketingCount,
  MarketingMeasure,
  MarketingQuantity,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Figure = z.strictObject({
  measure: text(1, 120),
  value: MarketingQuantity,
  target: marketingKnown(MarketingQuantity),
  direction: z.enum(["at-most", "at-least"]),
  previousPeriod: marketingKnown(MarketingQuantity),
  basis: text(1, 200),
});

const Campaign = z.strictObject({
  platform: text(1, 40),
  campaign: text(1, 80),
  spend: Money,
  returnOnSpend: MarketingMeasure,
});

const Test = z.strictObject({ test: text(1, 200), from: IsoDate });

const Change = z.strictObject({
  date: IsoDate,
  change: text(1, 200),
  reason: text(1, 300),
  effect: marketingKnown(text(1, 300)),
});

const Learning = z.strictObject({
  hypothesis: marketingProse(300),
  result: marketingProse(500),
  confidence: text(1, 200),
  decision: marketingProse(300),
});

const Waste = z.strictObject({
  outcome: z.enum(["wasted", "recovered"]),
  where: text(1, 200),
  amount: Money,
});

/** The body of the paid media return report, one key per section. */
export const MarketingPaidReportBody = z.strictObject({
  headline: marketingTable(marketingProse(500), { min: 3, max: 3 }),
  scorecard: marketingSection({
    figures: marketingTable(Figure, { min: 1 }),
    againstBreakEven: marketingProse(1500),
  }),
  reconciliation: marketingSection({
    platformResults: MarketingCount,
    platformValue: Money,
    clientRecords: MarketingCount,
    gap: MarketingMeasure,
    tolerance: MarketingMeasure,
    cause: marketingProse(500),
    outcomesReachPlatform: marketingProse(500),
  }),
  whatChanged: marketingTable(Change, { min: 1 }),
  whatWeLearned: marketingTable(Learning, { min: 1 }),
  diagnosis: marketingTable(Waste, { min: 1 }),
  nextPeriod: marketingSection({
    plan: marketingProse(800),
    budget: marketingSection({
      total: Money,
      lines: marketingTable(MarketingBudgetLine, { min: 1 }),
    }),
    targets: marketingProse(600),
    tests: marketingTable(Test, { min: 1 }),
  }),
  appendix: marketingSection({
    platformTables: marketingKnown(marketingTable(Campaign, { min: 1 })),
    definitions: marketingProse(400),
    dataQualityNotes: marketingProse(600),
  }),
});
export type MarketingPaidReportBody = z.infer<typeof MarketingPaidReportBody>;

/** The whole paid media return report: frame and body. */
export const MarketingPaidReport =
  marketingArtifact("paid-report", MarketingPaidReportBody);
export type MarketingPaidReport = z.infer<typeof MarketingPaidReport>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_PAID_REPORT_SECTIONS = {
  "Headline": "headline",
  "Scorecard": "scorecard",
  "Reconciliation": "reconciliation",
  "What changed": "whatChanged",
  "What we learned": "whatWeLearned",
  "Diagnosis": "diagnosis",
  "Next period": "nextPeriod",
  "Appendix": "appendix",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_PAID_REPORT_HEADER = [] as const;
