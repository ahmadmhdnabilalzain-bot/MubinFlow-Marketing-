import { z } from "zod";
import { marketingArtifact } from "./marketing-envelope";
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
  const seen = new Set(b.budgetAndForecast.revenueBridge
    .map((r) => r.scenario));
  if (seen.size !== 3) {
    ctx.addIssue({ code: "custom",
      path: ["budgetAndForecast", "revenueBridge"],
      message: "one block for each of pessimistic, base and optimistic" });
  }
});
export type MarketingStrategyBody = z.infer<typeof MarketingStrategyBody>;

/** The whole marketing strategy: frame and body. */
export const MarketingStrategy =
  marketingArtifact("marketing-strategy", MarketingStrategyBody);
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
