import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingCount,
  MarketingMeasure,
  MarketingOwner,
  MarketingPercent,
  MarketingRef,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Objective = marketingSection({
  goal: z.strictObject({
    number: MarketingCount,
    date: IsoDate,
    stage: text(1, 120),
  }),
  today: MarketingCount,
  ceiling: Money,
  contribution: marketingKnown(z.strictObject({
    amount: Money,
    costSource: text(1, 200),
  })),
  breakEvenCost: z.strictObject({
    cost: Money,
    basis: marketingProse(500),
  }),
  breakEvenReturn: marketingOrNotApplicable(MarketingMeasure),
  targetCost: marketingTable(z.strictObject({
    stage: text(1, 120),
    cost: Money,
  }), { min: 1 }),
  targetReturn: marketingOrNotApplicable(MarketingMeasure),
  resultsNeeded: MarketingCount,
  spendNeeded: Money,
  verdict: z.strictObject({
    word: z.enum(["enough", "tight", "short"]),
    follows: marketingProse(500),
  }),
});

const Platform = marketingSection({
  platforms: marketingTable(z.strictObject({
    platform: text(1, 120),
    role: z.enum(["search", "social", "video", "display"]),
    sharePercent: MarketingPercent,
    amount: Money,
    reason: text(1, 300),
  }), { min: 1 }),
  leftOut: marketingTable(z.strictObject({
    platform: text(1, 120),
    reason: text(1, 300),
  })),
});

const CampaignRow = z.strictObject({
  name: text(1, 160),
  objective: text(1, 120),
  bidStrategy: text(1, 200),
  language: text(1, 80),
  location: text(1, 120),
  dailyBudget: Money,
  expectedConversions: MarketingCount,
  learningVolume: text(1, 300),
});

const Rejected = z.strictObject({
  option: text(1, 200),
  whyNot: text(1, 300),
  source: text(1, 200),
  reverseWhen: text(1, 300),
  reviewDate: IsoDate,
});

const Structure = marketingSection({
  campaigns: marketingTable(CampaignRow, { min: 1 }),
  heldBack: marketingTable(z.strictObject({
    campaign: text(1, 160),
    releasedBy: text(1, 200),
  })),
});

const Audiences = marketingSection({
  prospecting: marketingTable(z.strictObject({
    platform: text(1, 120),
    audience: text(1, 300),
    size: MarketingCount.optional(),
  }), { min: 1 }),
  retargeting: marketingTable(z.strictObject({
    platform: text(1, 120),
    source: text(1, 200),
    windowDays: z.number().int().min(1),
  })),
  exclusions: text(1, 200),
  customerLists: marketingOrNotApplicable(z.strictObject({
    consentedCount: MarketingCount,
    basis: text(1, 300),
  })),
});

const Creative = marketingSection({
  offer: text(1, 400),
  /** The products the ads promote: each is held while out of stock. */
  promotedProducts: z.array(text(1, 160)).min(1).optional(),
  callToAction: text(1, 200),
  adLanguages: marketingTable(z.strictObject({
    platform: text(1, 120),
    languages: z.array(z.enum(["en", "ar"])).min(1),
  }), { min: 1 }),
  sizes: marketingProse(500),
  placements: marketingTable(z.strictObject({
    platform: text(1, 120),
    placement: marketingOrNotApplicable(text(1, 200)),
  }), { min: 1 }),
  claimsNeedingApproval: marketingTable(z.strictObject({
    claim: text(1, 300),
    approvedBy: MarketingOwner,
  }), { min: 1 }),
});

const Budget = marketingSection({
  monthly: Money,
  weekly: Money,
  daily: Money,
  seasonalShape: marketingTable(z.strictObject({
    period: text(1, 120),
    dates: text(1, 200),
    change: text(1, 300),
  }), { min: 1 }),
  testReserve: z.strictObject({ percent: MarketingPercent, amount: Money }),
});

const Scenario = z.strictObject({
  scenario: z.enum(["low", "base", "high"]),
  spend: Money,
  clicks: MarketingCount,
  results: MarketingCount,
  costPerResult: Money,
  firstReturn: MarketingMeasure,
  longReturn: MarketingMeasure,
  assumes: text(1, 200),
});

const Forecast = marketingSection({
  scenarios: marketingTable(Scenario),
  assumptions: marketingTable(z.strictObject({
    assumption: text(1, 300),
    basis: text(1, 300),
  }), { min: 1 }),
  baseAgainstCap: marketingProse(500),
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
  currentState: text(1, 300),
  primaryActions: marketingTable(z.strictObject({
    platform: text(1, 120),
    action: text(1, 300),
  }), { min: 1 }),
  items: marketingTable(z.strictObject({
    item: text(1, 200),
    owner: MarketingOwner,
    testDate: IsoDate,
  }), { min: 1 }),
  attribution: marketingTable(z.strictObject({
    platform: text(1, 120),
    setting: text(1, 300),
  }), { min: 1 }),
});

const Policy = marketingSection({
  sectorRules: marketingTable(marketingProse(500), { min: 1 }),
  permit: z.strictObject({
    name: text(1, 200),
    number: marketingKnown(text(1, 120)),
    holder: MarketingOwner,
  }),
  stops: marketingProse(500),
});

const Guardrails = marketingSection({
  monthlyCap: Money,
  dailyCap: Money,
  perCampaignCap: Money,
  largestChange: z.strictObject({
    budgetPercent: MarketingPercent,
    bidPercent: MarketingPercent,
    frequency: text(1, 120),
  }),
  above: z.strictObject({
    signsOff: MarketingOwner,
    releases: MarketingOwner,
  }),
});

const Hypothesis = z.strictObject({
  hypothesis: text(1, 300),
  experimentPlan: marketingKnown(MarketingRef),
});

const Rhythm = z.strictObject({
  what: text(1, 200),
  to: MarketingOwner,
  when: text(1, 120),
});

/** The body of a paid media plan, one key per template section. */
export const MarketingPaidMediaPlanBody = z.strictObject({
  objectiveAndBreakEven: Objective,
  platformChoice: Platform,
  rejected: marketingTable(Rejected, { min: 1 }),
  structure: Structure,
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
  "Options rejected": "rejected",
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
