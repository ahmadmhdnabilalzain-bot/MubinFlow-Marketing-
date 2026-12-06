import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingOwner,
  MarketingPercent,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingOrNotApplicable } from "./marketing-fields-b6a";
import { marketingArtifact } from "./marketing-envelope";

const Objective = marketingSection({
  goal: marketingProse(600),
  contribution: marketingKnown(marketingProse(900)),
  breakEven: marketingProse(1000),
  targets: marketingProse(600),
  goalAgainstBudget: marketingProse(700),
});

const PlatformRow = z.strictObject({
  platform: text(1, 120),
  reason: text(1, 300),
  sharePercent: MarketingPercent,
  amount: Money,
});

const LeftOut = z.strictObject({
  platform: text(1, 120),
  reason: text(1, 300),
});

const CampaignRow = z.strictObject({
  campaign: text(1, 160),
  detail: marketingProse(500),
});

const Audiences = marketingSection({
  prospecting: marketingProse(500),
  retargeting: z.strictObject({
    who: text(1, 200),
    windowDays: z.number().int().min(1),
  }),
  exclusions: text(1, 200),
  customerLists: marketingOrNotApplicable(marketingProse(500)),
});

const Creative = marketingSection({
  offer: marketingProse(700),
  sizes: marketingProse(500),
  placements: marketingProse(300),
  claimsNeedingApproval: marketingProse(900),
});

const Budget = marketingSection({
  monthly: Money,
  weekly: Money,
  daily: Money,
  seasonalShape: marketingProse(600),
  testReserve: z.strictObject({ percent: MarketingPercent, amount: Money }),
});

const Scenario = z.strictObject({
  scenario: z.enum(["low", "base", "high"]),
  bookings: z.number().int().min(0),
  costEach: Money,
});

const Forecast = marketingSection({
  scenarios: marketingTable(Scenario),
  assumptions: marketingProse(900),
}).superRefine((f, ctx) => {
  const seen = f.scenarios.map((s) => s.scenario).sort().join();
  if (seen !== "base,high,low") {
    ctx.addIssue({
      code: "custom",
      path: ["scenarios"],
      message: "a forecast has one low, one base and one high scenario",
    });
  }
});

const Tracking = marketingSection({
  tracking: marketingProse(900),
  owner: MarketingOwner,
  testDate: IsoDate,
  attribution: marketingProse(500),
});

const Guardrails = marketingSection({
  monthlyCap: Money,
  dailyCap: Money,
  perCampaignDailyCap: Money,
  budgetChangePercent: MarketingPercent,
  bidChangePercent: MarketingPercent,
  aboveLimit: text(1, 300),
});

/** The body of a paid media plan, one key per template section. */
export const MarketingPaidMediaPlanBody = z.strictObject({
  objectiveAndBreakEven: Objective,
  platformChoice: marketingSection({
    platforms: marketingTable(PlatformRow, { min: 1 }),
    leftOut: marketingTable(LeftOut),
  }),
  structure: marketingTable(CampaignRow, { min: 1 }),
  audiences: Audiences,
  creativeAndOffer: Creative,
  budgetAndPacing: Budget,
  forecast: Forecast,
  trackingAndAttribution: Tracking,
  policyAndApprovals: marketingTable(marketingProse(700), { min: 1 }),
  guardrails: Guardrails,
  testPlan: marketingTable(z.strictObject({
    rank: z.number().int().min(1),
    hypothesis: text(1, 300),
  }), { min: 1 }),
  reportingRhythm: marketingProse(500),
});
export type MarketingPaidMediaPlanBody =
  z.infer<typeof MarketingPaidMediaPlanBody>;

/** The whole paid media plan: frame and body. */
export const MarketingPaidMediaPlan =
  marketingArtifact("paid-media-plan", MarketingPaidMediaPlanBody);
export type MarketingPaidMediaPlan = z.infer<typeof MarketingPaidMediaPlan>;

/** Template heading -> body key. */
export const MARKETING_PAID_MEDIA_PLAN_SECTIONS = {
  "Objective and break-even": "objectiveAndBreakEven",
  "Platform choice": "platformChoice",
  "Structure": "structure",
  "Audiences": "audiences",
  "Creative and offer": "creativeAndOffer",
  "Budget and pacing": "budgetAndPacing",
  "Forecast": "forecast",
  "Tracking and attribution": "trackingAndAttribution",
  "Policy and approvals": "policyAndApprovals",
  "Guardrails": "guardrails",
  "Test plan": "testPlan",
  "Reporting rhythm": "reportingRhythm",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_PAID_MEDIA_PLAN_HEADER = [] as const;
