import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingPeriod,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingLooseMeasure } from "./marketing-fields-b7b";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingScorecardAccounts,
  MarketingScorecardMetric,
} from "./marketing-art-agency-scorecard-rows";

const Cell = z.union([Money, MarketingMeasure, MarketingLooseMeasure]);
const Pct = MarketingMeasure;

const Headline = marketingTable(z.strictObject({
  metric: MarketingScorecardMetric,
  now: Cell,
  prior: Cell,
  twelveMonthAverage: Cell,
  limit: Cell,
  status: z.enum(["g", "a", "r"]),
  owner: MarketingOwner,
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

const Money_ = marketingSection({
  revenue: marketingSection({
    fees: marketingKnown(Money),
    project: marketingKnown(Money),
    passThrough: marketingKnown(Money),
  }),
  deliveryMargin: marketingSection({
    month: Pct, yearToDate: marketingKnown(Pct),
  }),
  netMargin: marketingSection({ month: Pct, yearToDate: Pct }),
  cash: marketingSection({
    invoiced: marketingKnown(Money),
    collected: marketingKnown(Money),
    overdueOver30: marketingKnown(Money),
    overdueOver60: marketingKnown(Money),
    daysSalesOutstanding: marketingKnown(MarketingLooseMeasure),
    monthsOfFixedCost: MarketingLooseMeasure,
  }),
  forecast: marketingSection({
    committed: Money, likely: Money, possible: Money,
  }),
});

const Delivery = marketingSection({
  onTime: Pct,
  firstTimeApproval: Pct,
  clientReportedErrors: z.number().int().min(0),
  escalationsOpened: z.number().int().min(0),
  escalationsClosed: z.number().int().min(0),
  resultsPerAccount: marketingTable(z.strictObject({
    client: text(1, 120),
    result: text(1, 300),
  })),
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
  opportunities: marketingTable(z.strictObject({
    stage: text(1, 80),
    value: Money,
    probability: marketingKnown(Pct),
  })),
  coverage: MarketingLooseMeasure,
  winsAndLosses: marketingTable(z.strictObject({
    outcome: z.enum(["win", "loss"]),
    reason: text(1, 300),
  })),
  pitchHours: z.number().min(0),
});

/** The body of the agency scorecard, one key per template section. */
export const MarketingAgencyScorecardBody = z.strictObject({
  cutOffAndSources: marketingSection({
    month: MarketingPeriod,
    dataCutOff: IsoDate,
    sources: marketingProse(800),
  }),
  headline: Headline,
  money: Money_,
  accounts: MarketingScorecardAccounts,
  delivery: Delivery,
  peopleAndCapacity: People,
  pipeline: Pipeline,
  incidents: marketingTable(z.strictObject({
    date: marketingKnown(IsoDate),
    account: text(1, 120),
    effect: text(1, 300),
    owner: marketingKnown(MarketingOwner),
  })),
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
