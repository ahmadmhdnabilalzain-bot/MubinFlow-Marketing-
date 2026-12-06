import { z } from "zod";
import { Money, text } from "./primitives";
import {
  MarketingKpiRow,
  MarketingPercent,
  marketingProse,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Action = z.strictObject({
  what: text(1, 400),
  owner: text(1, 80).optional(),
});

const PageOne = z.strictObject({
  situation: marketingProse(1500),
  diagnosis: marketingProse(1500),
  guidingPolicy: marketingProse(1500),
  actions: z.array(Action).min(3).max(5),
  targets: marketingProse(800),
  budgetAndFirst30Days: marketingProse(800),
});

const Objectives = z.strictObject({
  businessGoal: marketingProse(800),
  kpis: z.array(MarketingKpiRow).min(1),
});

const Segment = z.strictObject({
  name: text(1, 160),
  kind: z.enum(["target", "excluded"]),
  reason: text(1, 300).optional(),
});

const Audience = z.strictObject({
  segments: z.array(Segment).min(1),
  positioning: marketingProse(1500),
  languageApproach: marketingProse(800).optional(),
  claimsRegister: marketingProse(2500),
});

const ChannelRow = z.strictObject({
  channel: text(1, 120),
  job: text(1, 200),
  budget: Money.nullable(),
  segment: text(1, 120).optional(),
  message: text(1, 200).optional(),
  kpi: text(1, 120).optional(),
  owner: text(1, 80).optional(),
});

const JourneyChannelPlan = z.strictObject({
  journey: marketingProse(1500).optional(),
  channels: z.array(ChannelRow).min(1),
  rejected: z.array(z.strictObject({
    channel: text(1, 120),
    reason: text(1, 300).optional(),
  })),
});

const BrandActivation = z.strictObject({
  activationPercent: MarketingPercent,
  brandPercent: MarketingPercent,
  reasoning: marketingProse(1500),
  evidenceGrade: text(1, 200).optional(),
});

const Scenario = z.strictObject({
  name: z.enum(["base", "pessimistic", "optimistic"]),
  result: z.number(),
  costPerResult: Money,
});

const BudgetForecast = z.strictObject({
  scenarios: z.array(Scenario).length(3),
  workings: marketingProse(4000),
  bindingConstraint: text(1, 400),
  decisionTriggers: marketingProse(800).optional(),
});

const Test = z.strictObject({
  name: text(1, 200),
  metric: text(1, 120).optional(),
  duration: text(1, 80).optional(),
});

/** The body of the marketing strategy, one key per template section. */
export const MarketingStrategyBody = z.strictObject({
  pageOne: PageOne,
  objectives: Objectives,
  audience: Audience,
  journeyChannelPlan: JourneyChannelPlan,
  brandActivation: BrandActivation,
  budgetForecast: BudgetForecast,
  offerPricing: marketingProse(1500).optional(),
  testAgenda: z.strictObject({
    assumptions: marketingProse(1500).optional(),
    tests: z.array(Test).min(1),
  }),
  reportingRhythm: marketingProse(1200).optional(),
});
export type MarketingStrategyBody = z.infer<typeof MarketingStrategyBody>;

/** The whole marketing strategy: frame and body. */
export const MarketingStrategy =
  marketingArtifact("marketing-strategy", MarketingStrategyBody);
export type MarketingStrategy = z.infer<typeof MarketingStrategy>;

/** Template heading -> body key. */
export const MARKETING_STRATEGY_SECTIONS = {
  "Page one: the strategy on a page": "pageOne",
  "1. Objectives and KPI tree": "objectives",
  "2. Audience and positioning": "audience",
  "3. Journey and channel plan": "journeyChannelPlan",
  "4. Brand and activation balance": "brandActivation",
  "5. Budget and forecast": "budgetForecast",
  "6. Offer and pricing": "offerPricing",
  "7. Test-and-learn agenda": "testAgenda",
  "8. Reporting rhythm": "reportingRhythm",
} as const;
