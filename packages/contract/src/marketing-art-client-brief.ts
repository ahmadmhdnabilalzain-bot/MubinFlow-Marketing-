import { z } from "zod";
import { MarketingSector } from "./marketing-reference-index";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingCount,
  MarketingEvidence,
  MarketingMeasure,
  marketingKnownAsked,
  marketingKnownAskedAssumed as KAA,
  marketingOptionalSection,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingPositioning } from "./marketing-positioning";

const Who = z.strictObject({ name: text(1, 80), role: text(1, 120) });
// What only the client knows may be "not known", with who is asked.
const KA = marketingKnownAsked;
const Reckoning = z.strictObject({
  results: marketingKnownAsked(MarketingCount),
  arithmetic: text(1, 160),
});
const Dated = z.strictObject({ from: IsoDate, to: IsoDate });

const Snapshot = marketingSection({
  legalName: KA(text(1, 160)),
  tradeName: text(1, 120),
  licenceAuthority: KA(text(1, 160)),
  licenceNumber: KA(text(1, 60)),
  zone: KA(z.enum(["mainland", "free-zone"])),
  address: KA(text(1, 200)),
  phone: marketingKnownAsked(text(1, 40)),
  website: text(1, 200),
  business: marketingProse(1200),
  markets: z.array(text(1, 160)).min(1),
  customerLanguages: z.array(Lang).min(1),
  customerLanguageShare: marketingKnownAsked(text(1, 120)),
  serviceLines: z.array(text(1, 120)).min(1),
  contractStart: KA(IsoDate),
  businessModel: text(1, 300).optional(),
  revenueDrivers: z.array(text(1, 200)).min(1).optional(),
});

const People = marketingSection({
  decisionMaker: KA(Who.extend({ language: Lang })),
  approver: KA(Who.extend({ turnaroundWorkingDays:
    KA(z.number().int().min(0)) })),
  dayToDayContact: KA(Who.extend({
    languages: z.array(Lang).min(1),
    hoursReachable: text(1, 80),
  })),
  brandVoiceOwner: KA(Who),
  veto: KA(Who.extend({ on: text(1, 200) })),
});

const BusinessGoal = marketingSection({
  quote: marketingProse(600),
  successAtDay90: marketingProse(600),
});

const GoalTargetCeilingLeadDefinition = marketingSection({
  metric: text(1, 160),
  baselineValue: KAA(z.number()),
  baselineSource: text(1, 200),
  targetValue: KAA(z.number()),
  targetDate: KAA(IsoDate),
  costCeiling: KAA(Money),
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
  mediaMonthly: KAA(Money),
  vatBasis: marketingKnownAsked(z.enum(["included", "excluded"])),
  agencyFee: KAA(Money),
  platformPayer: KA(z.enum(["client-card", "agency-card", "invoiced"])),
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
  buyerVersusUser: KA(z.enum(["same-person", "different-people"])),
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
  whoAnswers: KA(text(1, 200)),
  openingHours: KA(text(1, 200)),
  responseTime: z.strictObject({
    typical: marketingKnownAsked(MarketingMeasure),
    range: text(1, 200),
  }),
  enquiryToSale: KA(marketingProse(600)),
  heroStock: marketingOrNotApplicable(marketingTable(z.strictObject({
    product: text(1, 160),
    inStock: z.boolean(),
    source: text(1, 200),
    date: IsoDate,
  }), { min: 1 })).optional(),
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
  approvalRoute: KA(text(1, 300)),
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
  ranBefore: KA(text(1, 300)),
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
    status: KA(z.enum(["held", "outstanding"])),
    number: marketingKnownAsked(text(1, 60)),
  })),
  claimsRestrictions: z.array(text(1, 300)),
  seasonality: text(1, 200),
  capacityLimits: marketingKnownAsked(text(1, 200)),
  blackoutDates: marketingKnownAsked(z.array(Dated)),
});

// The questions for the client: the brief's not-knowns, grouped and
// worded for the client. Present while any is open; else not applicable.
// It is the agency's working list, never shown to the client as a form
// (`LEDGER.md` 4le): the client's choices are on the set-up screen.
const Question = z.strictObject({
  field: text(1, 120),
  group: z.enum(["business", "people", "money", "customers", "access"]),
  ask: text(1, 300),
  why: text(1, 300),
});
const Questions = marketingOptionalSection({
  questions: marketingTable(Question, { min: 1 }),
});

/** The body of the client brief: one key per section of the template. */
export const MarketingClientBriefBody = z.strictObject({
  /** The business sector, asked first and read by every later step
   * (LEDGER 4ph, 4pi): the client's own words, the sector they resolve
   * to, and whether the flow adds it for this order. */
  sectorWords: text(1, 300),
  sector: MarketingSector,
  sectorNew: z.boolean().optional(),
  snapshot: Snapshot,
  people: People,
  businessGoal: BusinessGoal,
  goalTargetCeilingLeadDefinition: GoalTargetCeilingLeadDefinition,
  budget: Budget,
  customers: Customers,
  /** Who buys and why the client is stronger (LEDGER 4zd, 4ze); the
   * brief is refused at submit while it has a fault. */
  positioning: MarketingPositioning.optional(),
  /** The order's own signed answers, by field, word for word: put by
   * the code at submit, never written by an agent. */
  // bound: id: a line's field and its saved answer, as signed
  orderAnswers: z.record(z.string().max(40), z.string().max(600))
    .optional(),
  competitors: marketingTable(Competitor),
  offerAndSalesProcess: OfferAndSalesProcess,
  brandAndAssets: BrandAndAssets,
  channelsAndHistory: ChannelsAndHistory,
  baseline: Baseline,
  constraintsAndPermits: ConstraintsAndPermits,
  questionsForClient: Questions,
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
  "13. Questions for the client": "questionsForClient",
} as const;
