import { z } from "zod";
import { Money, text } from "./primitives";
import {
  MarketingKpiRow,
  MarketingMeasure,
  MarketingOwner,
  MarketingPercent,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Action = z.strictObject({
  what: text(1, 400),
  owner: MarketingOwner.optional(), // TIGHTEN: "each with an owner"
});

const PageOne = marketingSection({
  situation: marketingProse(1500),
  diagnosis: marketingProse(1500),
  guidingPolicy: marketingProse(1500),
  actions: marketingTable(Action, { min: 3, max: 5 }),
  targets: marketingProse(800),
  budgetAndFirst30Days: marketingProse(800),
});

const Objectives = marketingSection({
  businessGoal: marketingProse(800),
  kpis: marketingTable(MarketingKpiRow, { min: 1 }),
});

const Segment = z.strictObject({
  name: text(1, 160),
  kind: z.enum(["target", "excluded"]),
  reason: text(1, 300).optional(),
});

const Audience = marketingSection({
  segments: marketingTable(Segment, { min: 1 }),
  positioning: marketingProse(1500),
  // TIGHTEN: "language approach (Arabic, English)"
  languageApproach: marketingProse(800).optional(),
  claimsRegister: marketingProse(2500),
});

const ChannelRow = z.strictObject({
  channel: text(1, 120),
  job: text(1, 200),
  budget: Money.nullable(),
  // TIGHTEN: "channel, job, segment, message, KPI, budget, owner"
  segment: text(1, 120).optional(),
  message: text(1, 200).optional(), // TIGHTEN: same line
  kpi: text(1, 120).optional(), // TIGHTEN: same line
  owner: MarketingOwner.optional(), // TIGHTEN: same line
});

const Rejected = z.strictObject({
  channel: text(1, 120),
  // TIGHTEN: "rejected, with the rule that rejected them"
  reason: text(1, 300).optional(),
});

const JourneyChannelPlan = marketingSection({
  // TIGHTEN: "Journey map with durations and drop rates"
  journey: marketingProse(1500).optional(),
  channels: marketingTable(ChannelRow, { min: 1 }),
  rejected: marketingTable(Rejected),
});

const BrandActivation = marketingSection({
  activationPercent: MarketingPercent,
  brandPercent: MarketingPercent,
  reasoning: marketingProse(1500),
  // TIGHTEN: "the split with its reasoning and the evidence grade"
  evidenceGrade: text(1, 200).optional(),
});

const Scenario = z.strictObject({
  name: z.enum(["base", "pessimistic", "optimistic"]),
  result: MarketingMeasure,
  costPerResult: Money,
});

const BudgetForecast = marketingSection({
  scenarios: marketingTable(Scenario, { min: 3, max: 3 }),
  workings: marketingProse(4000),
  bindingConstraint: text(1, 400),
  // TIGHTEN: "decision triggers for scale, hold and stop"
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
  // TIGHTEN: "6. Offer and pricing" is a section of the template
  offerPricing: marketingProse(1500).optional(),
  testAgenda: marketingSection({
    // TIGHTEN: "Assumption list with grade, impact, uncertainty"
    assumptions: marketingProse(1500).optional(),
    tests: marketingTable(Test, { min: 1, max: 5 }),
  }),
  // TIGHTEN: "8. Reporting rhythm" is a section of the template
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
