import { z } from "zod";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingCount,
  MarketingEvidence,
  MarketingMeasure,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Who = z.strictObject({ name: text(1, 80), role: text(1, 120) });
const Reckoning = z.strictObject({
  results: MarketingCount,
  arithmetic: text(1, 160),
});
const Dated = z.strictObject({ from: IsoDate, to: IsoDate });

const Snapshot = marketingSection({
  legalName: text(1, 160),
  tradeName: text(1, 120),
  licenceAuthority: text(1, 160),
  licenceNumber: marketingKnown(text(1, 60)),
  zone: z.enum(["mainland", "free-zone"]),
  address: text(1, 200),
  phone: marketingKnown(text(1, 40)),
  website: text(1, 200),
  business: text(1, 400),
  markets: z.array(text(1, 160)).min(1),
  customerLanguages: z.array(Lang).min(1),
  customerLanguageShare: marketingKnown(text(1, 120)),
  serviceLines: z.array(text(1, 120)).min(1),
  contractStart: IsoDate,
  businessModel: text(1, 300).optional(),
  revenueDrivers: z.array(text(1, 200)).min(1).optional(),
});

const People = marketingSection({
  decisionMaker: Who.extend({ language: Lang }),
  approver: Who.extend({ turnaroundWorkingDays: z.number().int().min(0) }),
  dayToDayContact: Who.extend({
    languages: z.array(Lang).min(1),
    hoursReachable: text(1, 80),
  }),
  brandVoiceOwner: Who,
  veto: Who.extend({ on: text(1, 200) }),
});

const BusinessGoal = marketingSection({
  quote: marketingProse(600),
  successAtDay90: marketingProse(600),
});

const GoalTargetCeilingLeadDefinition = marketingSection({
  metric: text(1, 160),
  baselineValue: z.number(),
  baselineSource: text(1, 200),
  targetValue: z.number(),
  targetDate: IsoDate,
  costCeiling: Money,
  resultDefinition: text(1, 160),
  leadDefinition: z.strictObject({
    counts: marketingProse(600),
    doesNotCount: marketingProse(400),
  }),
  valueFirstVisit: Money,
  valueTwelveMonth: Money,
  closeRates: marketingTable(z.strictObject({
    step: text(1, 120),
    rate: MarketingMeasure,
  }), { min: 1 }),
  capacityCeiling: marketingKnown(text(1, 200)),
});

const Budget = marketingSection({
  mediaMonthly: Money,
  vatBasis: marketingKnown(z.enum(["included", "excluded"])),
  agencyFee: Money,
  platformPayer: z.enum(["client-card", "agency-card", "invoiced"]),
  resultsBoughtAtCeiling: Reckoning,
  extraResultsNeeded: Reckoning,
  coverage: z.strictObject({
    value: MarketingMeasure,
    assumption: text(1, 300),
  }),
  verdict: z.enum(["workable", "tight", "unrealistic"]),
});

const Customers = marketingSection({
  idealCustomerWho: text(1, 160),
  idealCustomerWhere: text(1, 160),
  idealCustomerLanguage: z.array(Lang).min(1),
  idealCustomerTrigger: text(1, 300),
  idealCustomerObjection: text(1, 300),
  secondSegment: text(1, 300),
  buyerVersusUser: z.enum(["same-person", "different-people"]),
  sourceOfClaims: MarketingEvidence,
  statedBy: marketingTable(Who, { min: 1 }),
});

const Competitor = z.strictObject({
  name: text(1, 120),
  siteAddress: marketingOrNotApplicable(marketingKnown(text(1, 160))),
  kind: z.enum(["direct", "indirect", "aspirational"]),
  whyListed: text(1, 200),
  evidence: MarketingEvidence,
});

const OfferAndSalesProcess = marketingSection({
  pricePoints: marketingTable(z.strictObject({
    item: text(1, 160),
    amount: marketingKnown(Money),
  }), { min: 1 }),
  marginPercent: MarketingMeasure,
  enquiryChannels: z.array(
    z.enum(["phone", "whatsapp", "form", "email", "walk-in"])).min(1),
  whoAnswers: text(1, 200),
  openingHours: text(1, 200),
  responseTime: z.strictObject({
    typical: MarketingMeasure,
    range: text(1, 200),
  }),
  enquiryToSale: marketingProse(600),
  offerTerms: z.strictObject({
    eligibility: text(1, 300),
    limits: text(1, 300),
    commercialTerms: text(1, 300),
  }).optional(),
  competitivePosition: marketingProse(600).optional(),
  categoryConventions: marketingProse(600).optional(),
});

const BrandAndAssets = marketingSection({
  inventoryResultPerAsset: marketingTable(z.strictObject({
    asset: text(1, 120),
    result: z.enum(["present", "poor", "missing"]),
    finding: text(1, 300),
  }), { min: 1 }),
  toneOfVoiceObserved: text(1, 300),
  approvalRoute: text(1, 300),
  reputation: text(1, 300).optional(),
  strategicPriorities: z.array(text(1, 200)).min(1).optional(),
  forbiddenClaims: z.array(text(1, 300)).optional(),
});

/** A social account the client's own site links to is taken as the
 * client's own, recorded as "linked from the site", and the client is
 * asked to confirm it; nothing else about the site viewer changes. */
const Account = z.strictObject({
  account: text(1, 160),
  owner: text(1, 120),
  origin: z.enum(["given-by-client", "linked-from-site"]).optional(),
  confirmation: z.enum(["asked", "confirmed", "not-the-clients"])
    .optional(),
}).superRefine((a, ctx) => {
  if (a.origin === "linked-from-site" && a.confirmation === undefined) {
    ctx.addIssue({ code: "custom", path: ["confirmation"],
      message: "an account linked from the site is put to the client "
        + "to confirm: state asked, confirmed or not-the-clients" });
  }
  if (a.origin !== "linked-from-site" && a.confirmation !== undefined) {
    ctx.addIssue({ code: "custom", path: ["confirmation"],
      message: "only an account linked from the site is confirmed" });
  }
});

const ChannelsAndHistory = marketingSection({
  accounts: marketingTable(Account),
  ranBefore: text(1, 300),
  claimedResults: marketingKnown(text(1, 300)),
  neverTried: z.array(text(1, 160)),
  conversionEvents: z.union([z.literal("none"), marketingTable(
    z.strictObject({
      name: text(1, 120),
      tool: text(1, 80),
      firesOn: text(1, 200),
      lastVerified: IsoDate,
    }), { min: 1 })]),
});

const Baseline = marketingSection({
  takenOn: IsoDate,
  numbers: marketingTable(z.strictObject({
    number: text(1, 160),
    value: marketingKnown(MarketingMeasure),
    sourceAndWindow: text(1, 200),
    trackingClass: z.enum(["trusted", "partial", "broken"]),
  }), { min: 1 }),
});

const ConstraintsAndPermits = marketingSection({
  permits: marketingTable(z.strictObject({
    permit: text(1, 160),
    status: z.enum(["held", "outstanding"]),
    number: marketingKnown(text(1, 60)),
  })),
  claimsRestrictions: z.array(text(1, 300)),
  seasonality: text(1, 200),
  capacityLimits: marketingKnown(text(1, 200)),
  blackoutDates: marketingKnown(z.array(Dated)),
});

/** The body of the client brief: one key per section of the template. */
export const MarketingClientBriefBody = z.strictObject({
  snapshot: Snapshot,
  people: People,
  businessGoal: BusinessGoal,
  goalTargetCeilingLeadDefinition: GoalTargetCeilingLeadDefinition,
  budget: Budget,
  customers: Customers,
  competitors: marketingTable(Competitor),
  offerAndSalesProcess: OfferAndSalesProcess,
  brandAndAssets: BrandAndAssets,
  channelsAndHistory: ChannelsAndHistory,
  baseline: Baseline,
  constraintsAndPermits: ConstraintsAndPermits,
});
export type MarketingClientBriefBody =
  z.infer<typeof MarketingClientBriefBody>;

/** The whole client brief: frame and body. */
export const MarketingClientBrief =
  marketingArtifact("client-brief", MarketingClientBriefBody);
export type MarketingClientBrief = z.infer<typeof MarketingClientBrief>;

/** Template heading -> body key. */
export const MARKETING_CLIENT_BRIEF_SECTIONS = {
  "1. Snapshot": "snapshot",
  "2. People": "people",
  "3. Business goal": "businessGoal",
  "4. Goal, target, ceiling, lead definition":
    "goalTargetCeilingLeadDefinition",
  "5. Budget": "budget",
  "6. Customers": "customers",
  "7. Competitors": "competitors",
  "8. Offer and sales process": "offerAndSalesProcess",
  "9. Brand and assets": "brandAndAssets",
  "10. Channels and history": "channelsAndHistory",
  "11. Baseline": "baseline",
  "12. Constraints and permits": "constraintsAndPermits",
} as const;
