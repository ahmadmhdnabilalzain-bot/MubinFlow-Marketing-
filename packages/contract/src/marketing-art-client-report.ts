import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingCalendarMonth,
  marketingKnown,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Source = z.enum(["log", "platform", "analytics"]);

const ExecutiveSummary = marketingSection({
  resultAgainstGoal: marketingProse(600),
  reasons: marketingTable(marketingProse(400), { min: 2, max: 2 }),
  biggestRisk: marketingProse(400),
  decisionRequested: marketingProse(400),
  nextMonthPlan: marketingProse(500),
});

const ResultsAgainstGoal = marketingSection({
  kpis: marketingTable(z.strictObject({
    kpi: text(1, 120),
    goal: z.strictObject({
      value: z.number(),
      unit: text(1, 60),
      date: IsoDate,
    }),
    actual: marketingKnown(MarketingMeasure),
    gap: marketingKnown(MarketingMeasure),
    pace: marketingKnown(text(1, 80)),
    status: z.enum(["ahead", "on-track", "behind", "not-measurable-yet"]),
    source: Source,
  }), { min: 1 }),
  budgetPacing: z.strictObject({
    spend: Money,
    budget: Money,
    percent: MarketingMeasure,
  }),
  comparisonBasis: marketingProse(800),
});

const ChannelPerformance = marketingSection({
  rows: marketingTable(z.strictObject({
    channel: text(1, 120),
    spend: Money,
    outcome: MarketingMeasure,
    costPerOutcome: MarketingMeasure,
    change: text(1, 120),
    note: text(1, 200),
    source: Source,
  }), { min: 1 }),
  spendAndFees: marketingProse(400),
});

const Story = z.strictObject({
  what: marketingProse(500),
  soWhat: marketingProse(500),
  nowWhat: z.strictObject({
    action: marketingProse(400),
    owner: MarketingOwner,
    date: IsoDate,
  }),
  evidence: marketingProse(900),
});

const Recommendation = z.strictObject({
  recommendation: marketingProse(500),
  owner: MarketingOwner,
  costAed: Money,
  effect: marketingProse(400),
  deadline: IsoDate,
  clientDecides: z.enum(["yes", "no"]),
});

const NextMonth = marketingSection({
  priorities: z.array(text(1, 200)).min(1),
  calendarEvents: z.array(text(1, 200)),
  risks: marketingTable(z.strictObject({
    risk: text(1, 200),
    response: text(1, 300),
  })),
});

const Appendix = marketingSection({
  definitions: marketingTable(z.strictObject({
    metric: text(1, 80),
    definition: text(1, 300),
  })),
  sources: marketingTable(z.strictObject({
    source: text(1, 120),
    datePulled: IsoDate,
  }), { min: 1 }),
  knownGaps: marketingTable(z.strictObject({
    gap: text(1, 300),
    size: text(1, 120),
  })),
  arabicSummary: marketingOptionalSection({
    arabic: marketingProse(1000),
    gloss: marketingProse(1000),
  }),
});

/** The body of the monthly client report, one key per template section. */
export const MarketingClientReportBody = z.strictObject({
  period: MarketingCalendarMonth,
  executiveSummary: ExecutiveSummary,
  resultsAgainstGoal: ResultsAgainstGoal,
  channelPerformance: ChannelPerformance,
  theStoryOfTheMonth: marketingTable(Story, { min: 2, max: 3 }),
  learningsAndTests: marketingTable(z.strictObject({
    testOrLearning: text(1, 200),
    result: text(1, 300),
    decision: text(1, 300),
  })),
  recommendations: marketingTable(Recommendation, { min: 1 }),
  nextMonth: NextMonth,
  appendix: Appendix,
});
export type MarketingClientReportBody =
  z.infer<typeof MarketingClientReportBody>;

/** The whole monthly client report: frame and body. */
export const MarketingClientReport =
  marketingArtifact("client-report", MarketingClientReportBody);
export type MarketingClientReport = z.infer<typeof MarketingClientReport>;

/** Template heading -> body key (header lines are the frame). */
export const MARKETING_CLIENT_REPORT_SECTIONS = {
  "Executive summary": "executiveSummary",
  "Results against goal": "resultsAgainstGoal",
  "Channel performance": "channelPerformance",
  "The story of the month": "theStoryOfTheMonth",
  "Learnings and tests": "learningsAndTests",
  "Recommendations": "recommendations",
  "Next month": "nextMonth",
  "Appendix": "appendix",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_CLIENT_REPORT_HEADER = ["period"] as const;
