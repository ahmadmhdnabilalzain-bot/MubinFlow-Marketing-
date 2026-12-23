import { z } from "zod";
import { marketingArtifact } from "./marketing-envelope";
import { marketingFigureValue } from "./marketing-fields";
import { marketingRequireProvisional } from "./marketing-assumed-figures";
import {
  MarketingStrategyAgenda,
  MarketingStrategyAudience,
  MarketingStrategyBalance,
  MarketingStrategyForecast,
  MarketingStrategyJourney,
  MarketingStrategyObjectives,
  MarketingStrategyOffer,
  MarketingStrategyPageOne,
  MarketingStrategyRhythm,
} from "./marketing-art-marketing-strategy-rows";

const cents = (money: string) => Number(money.replace(".", ""));

type Bridge = MarketingStrategyBody["budgetAndForecast"]["revenueBridge"];

type Row = Bridge[number];

/** Whether the lines add to the total; a line not known cannot be
 * added, so it is not held to the sum. */
function adds(lines: readonly Row[], total: Row): boolean {
  const parts = lines.map((r) => marketingFigureValue(r.amount));
  const sum = marketingFigureValue(total.amount);
  if (sum === undefined || parts.some((p) => p === undefined)) return true;
  // half a fil apart is the same figure: decimals do not add exactly
  const added = (parts as number[]).reduce((n, x) => n + x, 0);
  return Math.abs(added - sum) < 0.005;
}

function checkBridge(rows: Bridge, ctx: z.RefinementCtx) {
  const path = ["budgetAndForecast", "revenueBridge"];
  const bad = (message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  const seen = new Set(rows.map((r) => r.scenario));
  if (seen.size !== 3) bad("a block for each of pessimistic, base, optimistic");
  for (const name of seen) {
    const block = rows.filter((r) => r.scenario === name);
    const total = block[block.length - 1];
    if (!total || !/^total/i.test(total.line)) {
      bad(`the ${name} block ends with a total line`);
    } else if (!adds(block.slice(0, -1), total)) {
      bad(`the ${name} lines add up to its total`);
    }
  }
}

/** The body of the marketing strategy, one key per template section. */
export const MarketingStrategyBody = z.strictObject({
  pageOne: MarketingStrategyPageOne,
  objectivesAndKpiTree: MarketingStrategyObjectives,
  audienceAndPositioning: MarketingStrategyAudience,
  journeyAndChannelPlan: MarketingStrategyJourney,
  brandAndActivationBalance: MarketingStrategyBalance,
  budgetAndForecast: MarketingStrategyForecast,
  offerAndPricing: MarketingStrategyOffer,
  testAndLearnAgenda: MarketingStrategyAgenda,
  reportingRhythm: MarketingStrategyRhythm,
}).superRefine((b, ctx) => {
  const sum = b.journeyAndChannelPlan.channels
    .reduce((n, c) => n + cents(c.aedPerMonth), 0);
  if (sum !== cents(b.pageOne.totalMonthlyBudget)) {
    ctx.addIssue({ code: "custom",
      path: ["journeyAndChannelPlan", "channels"],
      message: "the channel rows sum to the total monthly budget" });
  }
  checkBridge(b.budgetAndForecast.revenueBridge, ctx);
});
export type MarketingStrategyBody = z.infer<typeof MarketingStrategyBody>;

/** The whole marketing strategy: frame and body. */
export const MarketingStrategy =
  marketingArtifact("marketing-strategy", MarketingStrategyBody)
    .superRefine(marketingRequireProvisional);
export type MarketingStrategy = z.infer<typeof MarketingStrategy>;

/** Template heading -> body key. */
export const MARKETING_STRATEGY_SECTIONS = {
  "Page one: the strategy on a page": "pageOne",
  "Objectives and KPI tree": "objectivesAndKpiTree",
  "Audience and positioning": "audienceAndPositioning",
  "Journey and channel plan": "journeyAndChannelPlan",
  "Brand and activation balance": "brandAndActivationBalance",
  "Budget and forecast": "budgetAndForecast",
  "Offer and pricing": "offerAndPricing",
  "Test-and-learn agenda": "testAndLearnAgenda",
  "Reporting rhythm": "reportingRhythm",
} as const;
