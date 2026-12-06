import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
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
  goal: z.strictObject({
    number: MarketingMeasure,
    date: IsoDate,
    stage: text(1, 120),
  }),
  contribution: marketingKnown(z.strictObject({
    amount: Money,
    costSource: text(1, 200),
  })),
  breakEven: z.strictObject({
    cost: Money,
    return: marketingProse(700),
  }),
  targets: z.strictObject({
    costPerStage: marketingTable(z.strictObject({
      stage: text(1, 120),
      cost: Money,
    }), { min: 1 }),
    targetReturn: marketingOrNotApplicable(MarketingMeasure),
  }),
  goalAgainstBudget: z.strictObject({
    resultsNeeded: MarketingMeasure,
    spendNeeded: Money,
    verdict: marketingProse(500),
  }),
});

const Platform = marketingSection({
  platforms: marketingTable(z.strictObject({
    platform: text(1, 120),
    role: text(1, 120),
    sharePercent: MarketingPercent,
    reason: text(1, 300),
  }), { min: 1 }),
  leftOut: marketingTable(z.strictObject({
    platform: text(1, 120),
    reason: text(1, 300),
  })),
});

const CampaignRow = z.strictObject({
  name: text(1, 160),
  objective: text(1, 200),
  bidStrategy: text(1, 200),
  language: text(1, 80),
  location: text(1, 120),
  dailyBudget: Money,
  expectedConversions: marketingKnown(MarketingMeasure),
});

const Audiences = marketingSection({
  prospecting: marketingTable(z.strictObject({
    platform: text(1, 120),
    audience: text(1, 300),
    size: marketingKnown(MarketingMeasure).optional(),
  }), { min: 1 }),
  retargeting: marketingTable(z.strictObject({
    audience: text(1, 200),
    windowDays: z.number().int().min(1),
  })),
  exclusions: text(1, 200),
  customerLists: marketingOrNotApplicable(z.strictObject({
    consentedCount: z.number().int().min(0),
    consentBasis: text(1, 300),
  })),
});

const Creative = marketingSection({
  offer: text(1, 400),
  callToAction: text(1, 200),
  adLanguages: z.array(z.enum(["en", "ar"])).min(1),
  sizes: marketingProse(500),
  placements: marketingProse(300),
  claimsNeedingApproval: z.strictObject({
    claims: text(1, 300),
    approvedBy: MarketingOwner,
  }),
});

const Budget = marketingSection({
  monthly: Money,
  weekly: Money,
  daily: Money,
  seasonalShape: marketingTable(z.strictObject({
    event: text(1, 120),
    dates: text(1, 200),
    shape: text(1, 300),
  }), { min: 1 }),
  testReserve: z.strictObject({ percent: MarketingPercent, amount: Money }),
});

const Scenario = z.strictObject({
  scenario: z.enum(["low", "base", "high"]),
  spend: Money,
  clicks: marketingKnown(MarketingMeasure),
  results: MarketingMeasure,
  cost: Money,
  return: marketingKnown(MarketingMeasure),
});

const Forecast = marketingSection({
  scenarios: marketingTable(Scenario),
  assumptions: marketingTable(z.strictObject({
    assumption: text(1, 300),
    basis: text(1, 300),
  }), { min: 1 }),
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
  events: z.array(text(1, 200)).min(1),
  primaryActions: text(1, 200),
  windows: text(1, 300),
  offlineImport: text(1, 300),
  serverSide: text(1, 300),
  items: marketingTable(z.strictObject({
    item: text(1, 200),
    owner: MarketingOwner,
    testDate: IsoDate,
  }), { min: 1 }),
});

const Policy = marketingSection({
  sectorRules: marketingTable(marketingProse(500), { min: 1 }),
  permit: z.strictObject({
    name: text(1, 200),
    number: marketingKnown(text(1, 120)),
    holder: MarketingOwner,
  }),
  stopsLaunch: marketingProse(500),
});

const Guardrails = marketingSection({
  monthlyCap: Money,
  dailyCap: Money,
  perCampaignDailyCap: Money,
  budgetChangePercent: MarketingPercent,
  bidChangePercent: MarketingPercent,
  releaseAbove: text(1, 200),
});

const Hypothesis = z.strictObject({
  rank: z.number().int().min(1),
  hypothesis: text(1, 300),
  experimentPlan: marketingKnown(text(1, 120)),
});

const Rhythm = z.strictObject({
  what: text(1, 200),
  to: text(1, 120),
  when: text(1, 120),
});

/** The body of a paid media plan, one key per template section. */
export const MarketingPaidMediaPlanBody = z.strictObject({
  objectiveAndBreakEven: Objective,
  platformChoice: Platform,
  structure: marketingTable(CampaignRow, { min: 1 }),
  audiences: Audiences,
  creativeAndOffer: Creative,
  budgetAndPacing: Budget,
  forecast: Forecast,
  trackingAndAttribution: Tracking,
  policyAndApprovals: Policy,
  guardrails: Guardrails,
  testPlan: marketingTable(Hypothesis, { min: 1 }),
  reportingRhythm: marketingTable(Rhythm, { min: 1 }),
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
