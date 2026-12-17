import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingLooseMeasure,
  MarketingMeasure,
  MarketingCalendarMonth,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingScorecardAccounts,
  MarketingScorecardForecastRow,
  MarketingScorecardIncident,
  MarketingScorecardMetric,
  MarketingScorecardResultRow,
  MarketingScorecardStageRow,
  MarketingScorecardStatus,
} from "./marketing-art-agency-scorecard-rows";

const Cell = z.union([Money, MarketingMeasure, MarketingLooseMeasure]);
const Pct = MarketingMeasure;

const Headline = marketingTable(z.strictObject({
  metric: MarketingScorecardMetric,
  now: Cell,
  prior: Cell,
  twelveMonthAverage: Cell,
  limit: Cell,
  status: MarketingScorecardStatus,
  owner: MarketingAgentId,
}), { min: 8, max: 8 }).superRefine((rows, ctx) => {
  const seen = new Set<string>();
  rows.forEach((r, i) => {
    if (seen.has(r.metric)) {
      ctx.addIssue({ code: "custom", path: [i, "metric"],
        message: "each metric has one row" });
    }
    seen.add(r.metric);
  });
});

const Revenue = marketingSection({
  fees: Money, project: Money, passThrough: Money,
});

const Cash = marketingSection({
  invoiced: Money,
  collected: Money,
  overdueOver30: Money,
  overdueOver60: Money,
  daysSalesOutstanding: MarketingMeasure,
  monthsOfFixedCost: MarketingMeasure,
});

const MoneySection = marketingSection({
  revenue: Revenue,
  deliveryMargin: marketingSection({ month: Pct, yearToDate: Pct }),
  netMargin: marketingSection({ month: Pct, yearToDate: Pct }),
  reasonForMarginChange: marketingProse(500),
  cash: Cash,
  largestOverdueInvoice: marketingSection({
    client: text(1, 120),
    amount: Money,
    daysOverdue: z.number().int().min(0),
  }),
  forecast: marketingTable(MarketingScorecardForecastRow,
    { min: 3, max: 3 }),
});

const Delivery = marketingSection({
  onTime: Pct,
  firstTimeApproval: Pct,
  clientReportedErrors: z.number().int().min(0),
  escalationsOpened: z.number().int().min(0),
  escalationsClosed: z.number().int().min(0),
  causeOfApprovalMisses: marketingProse(300),
  resultsPerAccount: marketingTable(MarketingScorecardResultRow,
    { min: 1 }),
});

const People = marketingSection({
  utilisation: marketingTable(z.strictObject({
    role: text(1, 120),
    kind: z.enum(["human", "agent"]),
    percent: Pct,
  }), { min: 1 }),
  hoursOverPlan: marketingTable(z.strictObject({
    account: text(1, 120),
    hours: z.number().min(0),
  })),
  unplannedWork: Pct,
  freelancerSpend: Money,
  vacancies: z.array(text(1, 200)),
  keyPersonDependencies: z.array(text(1, 200)),
});

const Pipeline = marketingSection({
  byStage: marketingTable(MarketingScorecardStageRow, { min: 1 }),
  coverage: MarketingMeasure,
  winsAndLosses: marketingTable(z.strictObject({
    outcome: z.enum(["win", "loss"]),
    reason: text(1, 300),
  })),
  pitchHours: marketingSection({
    hours: MarketingMeasure,
    shareOfDeliveryHours: Pct,
  }),
});

/** The body of the agency scorecard, one key per template section. */
export const MarketingAgencyScorecardBody = z.strictObject({
  cutOffAndSources: marketingSection({
    month: MarketingCalendarMonth,
    dataCutOff: IsoDate,
    sources: marketingProse(800),
  }),
  headline: Headline,
  money: MoneySection,
  accounts: MarketingScorecardAccounts,
  delivery: Delivery,
  peopleAndCapacity: People,
  pipeline: Pipeline,
  incidents: z.union([
    marketingTable(MarketingScorecardIncident, { min: 1 }),
    z.literal("None in the month."),
  ]),
});
export type MarketingAgencyScorecardBody =
  z.infer<typeof MarketingAgencyScorecardBody>;

/** The whole agency scorecard: frame and body. */
export const MarketingAgencyScorecard =
  marketingArtifact("agency-scorecard", MarketingAgencyScorecardBody);
export type MarketingAgencyScorecard =
  z.infer<typeof MarketingAgencyScorecard>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_AGENCY_SCORECARD_SECTIONS = {
  "Cut-off and sources": "cutOffAndSources",
  "Headline": "headline",
  "Money": "money",
  "Accounts": "accounts",
  "Delivery": "delivery",
  "People and capacity": "peopleAndCapacity",
  "Pipeline": "pipeline",
  "Incidents": "incidents",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_AGENCY_SCORECARD_HEADER = [] as const;
