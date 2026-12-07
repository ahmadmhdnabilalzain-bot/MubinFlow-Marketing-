import { z } from "zod";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingCount,
  MarketingEvidence,
  MarketingMeasure,
  marketingKnownAsked,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Who = z.strictObject({ name: text(1, 80), role: text(1, 120) });
const Reckoning = z.strictObject({
  results: marketingKnownAsked(MarketingCount),
  arithmetic: text(1, 160),
});
const Dated = z.strictObject({ from: IsoDate, to: IsoDate });

const Snapshot = marketingSection({
  legalName: text(1, 160),
  tradeName: text(1, 120),
  licenceAuthority: text(1, 160),
  licenceNumber: marketingKnownAsked(text(1, 60)),
  zone: z.enum(["mainland", "free-zone"]),
  address: text(1, 200),
  phone: marketingKnownAsked(text(1, 40)),
  website: text(1, 200),
  business: text(1, 400),
  markets: z.array(text(1, 160)).min(1),
  customerLanguages: z.array(Lang).min(1),
  customerLanguageShare: marketingKnownAsked(text(1, 120)),
  serviceLines: z.array(text(1, 120)).min(1),
  contractStart: IsoDate,
  businessModel: text(1, 300).optional(),
  revenueDrivers: z.array(text(1, 200)).min(1).optional(),
});

const People = marketingSection({
  decisionMaker: Who.extend({ language: Lang }),
  approver: Who.extend({ turnaroundWorkingDays:
    marketingKnownAsked(z.number().int().min(0)) }),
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
  baselineValue: marketingKnownAsked(z.number()),
  baselineSource: text(1, 200),
  targetValue: marketingKnownAsked(z.number()),
  targetDate: marketingKnownAsked(IsoDate),
  costCeiling: marketingKnownAsked(Money),
  resultDefinition: text(1, 160),
  leadDefinition: z.strictObject({
    counts: marketingProse(600),
    doesNotCount: marketingProse(400),
  }),
  valueFirstVisit: marketingKnownAsked(Money),
  valueTwelveMonth: marketingKnownAsked(Money),
  closeRates: marketingTable(z.strictObject({
    step: text(1, 120),
    rate: marketingKnownAsked(MarketingMeasure),
  }), { min: 1 }),
  capacityCeiling: marketingKnownAsked(text(1, 200)),
});

const Budget = marketingSection({
  mediaMonthly: marketingKnownAsked(Money),
  vatBasis: marketingKnownAsked(z.enum(["included", "excluded"])),
  agencyFee: marketingKnownAsked(Money),
  platformPayer: z.enum(["client-card", "agency-card", "invoiced"]),
  resultsBoughtAtCeiling: Reckoning,
  extraResultsNeeded: Reckoning,
  coverage: z.strictObject({
    value: marketingKnownAsked(MarketingMeasure),
    assumption: text(1, 300),
  }),
  verdict: marketingKnownAsked(
    z.enum(["workable", "tight", "unrealistic"])),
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
  siteAddress: marketingOrNotApplicable(marketingKnownAsked(text(1, 160))),
  kind: z.enum(["direct", "indirect", "aspirational"]),
  whyListed: text(1, 200),
  evidence: MarketingEvidence,
});

const OfferAndSalesProcess = marketingSection({
  pricePoints: marketingTable(z.strictObject({
    item: text(1, 160),
    amount: marketingKnownAsked(Money),
  }), { min: 1 }),
  marginPercent: marketingKnownAsked(MarketingMeasure),
  enquiryChannels: z.array(
    z.enum(["phone", "whatsapp", "form", "email", "walk-in"])).min(1),
  whoAnswers: text(1, 200),
  openingHours: text(1, 200),
  responseTime: z.strictObject({
    typical: marketingKnownAsked(MarketingMeasure),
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

const ChannelsAndHistory = marketingSection({
  accounts: marketingTable(z.strictObject({
    account: text(1, 160),
    owner: text(1, 120),
  })),
  ranBefore: text(1, 300),
  claimedResults: marketingKnownAsked(text(1, 300)),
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
    value: marketingKnownAsked(MarketingMeasure),
    sourceAndWindow: text(1, 200),
    trackingClass: z.enum(["trusted", "partial", "broken"]),
  }), { min: 1 }),
});

const ConstraintsAndPermits = marketingSection({
  permits: marketingTable(z.strictObject({
    permit: text(1, 160),
    status: z.enum(["held", "outstanding"]),
    number: marketingKnownAsked(text(1, 60)),
  })),
  claimsRestrictions: z.array(text(1, 300)),
  seasonality: text(1, 200),
  capacityLimits: marketingKnownAsked(text(1, 200)),
  blackoutDates: marketingKnownAsked(z.array(Dated)),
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
