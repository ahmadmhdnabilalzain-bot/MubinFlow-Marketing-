import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingLooseMeasure,
  MarketingMeasure,
  MarketingOwner,
  MarketingPeriod,
  MarketingQuantity,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";

/** The eight metrics of the headline table. */
export const MarketingScorecardMetric = z.enum([
  "revenue", "delivery-margin", "net-margin", "cash-months",
  "overdue-over-45-days", "utilisation", "largest-client-share",
  "first-time-approval",
]);

/** A green, amber or red status, as the template's G, A, R. */
export const MarketingScorecardStatus = z.enum(["g", "a", "r"]);

/** The accounts section: shares, health and renewals. */
export const MarketingScorecardAccounts = marketingSection({
  topFive: marketingTable(z.strictObject({
    client: text(1, 120),
    share: MarketingMeasure,
  }), { min: 5, max: 5 }),
  largestShare: MarketingMeasure,
  aboveCap: z.array(text(1, 120)),
  health: marketingTable(z.strictObject({
    client: text(1, 120),
    health: MarketingScorecardStatus,
    reason: marketingProse(300),
    nextAction: marketingProse(300),
  }), { min: 1 }),
  renewalsIn90Days: z.array(text(1, 200)),
  noticesReceived: z.array(text(1, 200)),
});

/** The forecast of one month: committed, likely and possible AED. */
export const MarketingScorecardForecastRow = z.strictObject({
  month: MarketingPeriod,
  committed: Money,
  likely: Money,
  possible: Money,
});

/** The delivery section's result against target, per account. */
export const MarketingScorecardResultRow = z.strictObject({
  client: text(1, 120),
  measure: text(1, 120),
  result: MarketingQuantity,
  target: MarketingQuantity,
});

/** One stage of the pipeline: count, AED a month and probability. */
export const MarketingScorecardStageRow = z.strictObject({
  stage: text(1, 80),
  count: z.number().int().min(0),
  valuePerMonth: Money,
  probability: MarketingMeasure,
});

/** One incident: date, account, effect and owner. */
export const MarketingScorecardIncident = z.strictObject({
  date: IsoDate,
  account: text(1, 120),
  effect: text(1, 300),
  owner: MarketingOwner,
});

/** Coverage can pass 100 percent, so it is a loose measure. */
export const MarketingScorecardCoverage = MarketingLooseMeasure;
