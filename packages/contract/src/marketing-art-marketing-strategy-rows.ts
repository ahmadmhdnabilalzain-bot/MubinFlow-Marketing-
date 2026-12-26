import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  marketingKnown,
  marketingKnownAskedAssumed as figure,
  marketingKnownAsked,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { boundedText } from "./marketing-bounds";

const Grade = z.enum(["measured", "benchmarked", "inferred", "assumed"]);
const Scenario = z.enum(["pessimistic", "base", "optimistic"]);

/** Page one of the strategy: situation, policy, actions, budget. */
export const MarketingStrategyPageOne = marketingSection({
  situation: marketingProse(800),
  diagnosis: marketingProse(1000),
  guidingPolicy: marketingProse(1200),
  actions: marketingTable(z.strictObject({
    action: text(1, 200),
    owner: MarketingOwner,
    date: IsoDate,
  }), { min: 1 }),
  totalMonthlyBudget: Money,
  first30Days: marketingProse(600),
});

/** Objectives, KPI tree, targets and guardrails. */
export const MarketingStrategyObjectives = marketingSection({
  businessGoal: z.strictObject({
    amount: z.number(),
    unit: text(1, 160),
    date: IsoDate,
    source: text(1, 120),
  }),
  objectives: marketingTable(z.strictObject({
    objective: text(1, 80),
    stage: text(1, 60),
    directionAndSize: text(1, 160),
    date: IsoDate,
  }), { min: 1 }),
  kpiTree: marketingTable(z.strictObject({
    kpi: text(1, 120),
    parent: text(1, 80),
    kind: z.enum(["leading", "lagging"]),
    unit: z.enum(["count", "percent", "aed", "ratio", "days"]),
    baseline: marketingKnown(z.number()),
    measureName: text(1, 120),
  }), { min: 1 }),
  targets: marketingTable(z.strictObject({
    kpi: text(1, 120),
    floor: z.number(),
    target: z.number(),
    stretch: z.number(),
    date: IsoDate,
    basis: text(1, 160),
  }), { min: 1 }),
  ceilingCheck: marketingProse(800),
  guardrails: marketingTable(z.strictObject({
    guardrail: text(1, 120),
    limit: text(1, 60),
    why: text(1, 160),
  })),
});

/** Audience, positioning, message hierarchy and claims. */
export const MarketingStrategyAudience = marketingSection({
  targetSegments: z.array(text(1, 300)).min(1),
  excludedSegments: marketingTable(z.strictObject({
    segment: text(1, 160),
    reason: text(1, 300),
  })),
  positioningStatement: marketingProse(600),
  /** For a landing page the strategy gives a SET to lead with, never one
   * belief for every concept (LEDGER 4ll): several beliefs, each with the
   * moment it lands and its proof. */
  landingLeads: marketingTable(z.strictObject({
    belief: text(1, 200),
    moment: text(1, 200),
    proof: text(1, 200),
  }), { min: 2 }).optional(),
  messageHierarchy: marketingTable(z.strictObject({
    level: text(1, 60),
    message: text(1, 200),
    proof: text(1, 200),
  }), { min: 1 }),
  languageApproach: marketingProse(800),
  claimsRegister: marketingTable(z.strictObject({
    claim: text(1, 200),
    proof: text(1, 200),
    signedOffBy: MarketingOwner,
  }), { min: 1 }),
  imageAndWordingRules: marketingProse(900),
});

/** Journey map and channel plan. */
export const MarketingStrategyJourney = marketingSection({
  journeyMap: marketingTable(z.strictObject({
    step: text(1, 160),
    days: z.number().min(0),
    dropPercent: z.number().min(0).max(100),
    evidenceGrade: Grade,
  }), { min: 1 }),
  weakestStep: marketingProse(600),
  channels: marketingTable(z.strictObject({
    channel: text(1, 120),
    job: boundedText(1, 80, "id"),
    segment: text(1, 120),
    message: text(1, 120),
    kpi: text(1, 80),
    aedPerMonth: Money,
    owner: MarketingOwner,
  }), { min: 1 }),
  rejectedChannels: marketingTable(z.strictObject({
    channel: text(1, 120),
    ruleItFailed: text(1, 160),
    reason: text(1, 300),
  })),
});

/** The reach and conversion split. */
export const MarketingStrategyBalance = marketingSection({
  reachPercent: z.number().min(0).max(100),
  conversionPercent: z.number().min(0).max(100),
  reasoning: marketingProse(800),
  evidenceGrade: Grade,
});

/** Funnel, unit economics, revenue bridge and decision triggers. */
export const MarketingStrategyForecast = marketingSection({
  funnel: marketingTable(z.strictObject({
    stage: text(1, 120),
    rate: figure(z.number().min(0).max(100)),
    source: text(1, 80),
    grade: Grade,
  }), { min: 1 }),
  contributionPerSale: marketingKnownAsked(Money),
  firstSaleContribution: marketingKnownAsked(Money),
  breakEvenReturnOnAdSpend: z.strictObject({
    value: figure(MarketingMeasure),
    basis: text(1, 160),
  }),
  targetCostPerCustomer: figure(Money),
  paybackMonths: figure(z.number().positive()),
  basisOfTheUnitEconomics: marketingProse(1200),
  revenueBridge: marketingTable(z.strictObject({
    scenario: Scenario,
    line: text(1, 200),
    unit: z.enum(["aed", "bookings", "jobs"]),
    amount: figure(z.number()),
  }), { min: 3 }),
  bindingConstraint: marketingProse(800),
  decisionTriggers: marketingTable(z.strictObject({
    trigger: text(1, 120),
    number: text(1, 60),
    action: text(1, 60),
  }), { min: 1 }),
});

/** Offer, test agenda and reporting rhythm. */
export const MarketingStrategyOffer = marketingSection({
  offerChange: marketingProse(600),
  costInForecast: text(1, 300),
  test: text(1, 300),
});

/** The assumptions and the first five tests. */
export const MarketingStrategyAgenda = marketingSection({
  assumptions: marketingTable(z.strictObject({
    assumption: text(1, 160),
    grade: Grade,
    impact: z.number().int().min(1).max(5),
    uncertainty: z.number().int().min(1).max(5),
  }), { min: 1 }),
  firstFiveTests: marketingTable(z.strictObject({
    test: text(1, 120),
    hypothesis: text(1, 200),
    metric: text(1, 80),
    stopDate: IsoDate,
  }), { min: 1 }),
});

/** Check days, update rhythm, review dates and who decides. */
export const MarketingStrategyRhythm = marketingSection({
  weeklyCheckDay: text(1, 40),
  clientUpdate: text(1, 120),
  day45Review: IsoDate,
  day90Review: IsoDate,
  decidedBy: text(1, 160),
});
