import { z } from "zod";
import { text } from "./primitives";
import {
  MarketingMeasure,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingRag } from "./marketing-fields-b7b";

/** The eight metrics of the headline table. */
export const MarketingScorecardMetric = z.enum([
  "revenue", "delivery-margin", "net-margin", "cash-months",
  "overdue-over-45-days", "utilisation", "largest-client-share",
  "first-time-approval",
]);

/** The accounts section: shares, health and renewals. */
export const MarketingScorecardAccounts = marketingSection({
  topFive: marketingTable(z.strictObject({
    client: text(1, 120),
    share: MarketingMeasure,
  }), { min: 1 }),
  largestShare: MarketingMeasure,
  aboveCap: z.array(text(1, 120)),
  health: marketingTable(z.strictObject({
    client: text(1, 120),
    health: MarketingRag,
    reason: marketingProse(300),
    nextAction: marketingProse(300),
  })),
  renewalsIn90Days: z.array(text(1, 200)),
  noticesReceived: z.array(text(1, 200)),
});
