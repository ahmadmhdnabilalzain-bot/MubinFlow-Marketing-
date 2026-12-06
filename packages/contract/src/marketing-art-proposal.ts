import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingPerson,
  MarketingQuantity,
  marketingKnown,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

/** What a field the client did not give says, on the page too. */
export const MARKETING_NOT_SET = "not set";

/** A field the client did not give: it says so and holds nothing. */
export const MarketingNotSet =
  z.strictObject({ notSet: z.literal(MARKETING_NOT_SET) });

/** A field the client gives: its value, or "not set". Nothing fills
 * it with a guess. */
function clientGiven<T extends z.ZodType>(schema: T) {
  return z.union([schema, MarketingNotSet]);
}

/** The words a proposal field shows: its text, or "not set". */
export function marketingFieldText(v: unknown): string {
  if (typeof v === "string") return v;
  const set = v !== null && typeof v === "object" && "notSet" in v;
  return set || v === undefined || v === null
    ? MARKETING_NOT_SET : JSON.stringify(v);
}

const Situation = marketingSection({
  goal: clientGiven(marketingProse(500)),
  baseline: marketingKnown(marketingProse(700)),
  constraints: clientGiven(marketingProse(400)),
  valueCheck: marketingProse(1200),
});

const Approach = marketingOptionalSection({
  moves: marketingTable(z.strictObject({
    move: text(1, 300),
    measure: text(1, 120),
  }), { min: 3, max: 5 }),
  whyThis: text(1, 300),
});

const Deliverable = z.strictObject({
  deliverable: text(1, 200),
  count: z.number().int().min(1),
  frequency: text(1, 80),
  format: text(1, 80),
});

const Diagnostic = z.union([
  z.strictObject({ scope: text(1, 300), fee: Money }),
  z.strictObject({ notApplicable: text(1, 300) }),
]);

const ScopeOfWork = marketingSection({
  deliverables: marketingTable(Deliverable, { min: 1 }),
  diagnostic: Diagnostic,
  serviceLevels: z.strictObject({
    replyBusinessDays: z.number().int().min(1),
    reportDate: text(1, 80),
  }),
  languages: z.strictObject({
    spoken: z.array(text(1, 80)).min(1),
    arabicChecker: text(1, 200),
  }),
});

const Assumptions = marketingOptionalSection({
  accessAndAssets: clientGiven(z.strictObject({
    what: text(1, 300),
    withinDays: z.number().int().min(1),
  })),
  approvals: clientGiven(z.strictObject({
    approver: text(1, 120),
    turnaroundDays: z.number().int().min(1),
    feedbackRounds: z.number().int().min(1),
  })),
  thirdParties: marketingProse(500),
});

const Timeline = marketingOptionalSection({
  startTrigger: text(1, 200),
  firstDeliverable: z.strictObject({ what: text(1, 200), date: IsoDate }),
  firstReport: IsoDate,
  reviewPoint: IsoDate,
  reviewDecision: z.strictObject({
    decision: text(1, 200),
    measure: text(1, 200),
  }),
});

const FeeLine = z.strictObject({
  label: text(1, 120),
  amount: Money,
  per: text(1, 40),
});

const Performance = z.union([
  z.strictObject({
    base: Money,
    bonus: Money,
    trigger: text(1, 300),
    cap: Money,
    dataSource: text(1, 200),
  }),
  z.strictObject({ notApplicable: text(1, 300) }),
]);

const FeesAndBilling = marketingSection({
  feeModel: z.enum(["retainer", "project", "performance", "hybrid"]),
  fees: marketingTable(FeeLine, { min: 1 }),
  vat: z.strictObject({
    rate: MarketingMeasure,
    amounts: marketingTable(z.strictObject({
      invoice: text(1, 120),
      amount: Money,
    }), { min: 1 }),
  }),
  deposit: z.strictObject({ amount: Money, invoiced: text(1, 200) }),
  billing: z.strictObject({
    date: text(1, 200),
    paymentTermDays: z.number().int().min(0),
    method: text(1, 120),
  }),
  media: clientGiven(z.strictObject({
    monthly: Money, paidBy: text(1, 200),
  })),
  performanceElement: Performance,
  priceReview: z.strictObject({
    frequency: text(1, 80),
    noticeDays: z.number().int().min(0),
    limit: text(1, 200),
  }),
  validUntil: IsoDate,
});

const ChangeControl = marketingOptionalSection({
  raised: text(1, 200),
  estimated: text(1, 200),
  approved: text(1, 200),
  billed: text(1, 200),
  ratePerHour: Money,
  ratePerDay: Money,
  approver: MarketingPerson,
});

const Governance = marketingOptionalSection({
  contacts: z.strictObject({
    agency: marketingTable(z.strictObject({
      contact: MarketingOwner,
      role: text(1, 120),
    }), { min: 1 }),
    client: clientGiven(marketingTable(MarketingPerson, { min: 1 })),
  }),
  meetingRhythm: z.strictObject({
    who: z.array(MarketingOwner).min(2),
    length: MarketingMeasure,
    often: text(1, 120),
  }),
  reportDate: text(1, 120),
  escalationRoute: text(1, 300),
  aiUse: z.strictObject({
    work: marketingProse(400),
    reviewer: marketingProse(400),
    releaseLevel: text(1, 200),
    humanOnlyRoute: text(1, 200),
  }),
});

const Terms = marketingSection({
  term: MarketingMeasure,
  renewal: text(1, 200),
  noticeDays: z.number().int().min(0),
  termination: text(1, 300),
  exitHandoverWorkingDays: z.number().int().min(0),
  ownership: marketingProse(500),
  toolLicence: text(1, 300),
  confidentiality: text(1, 300),
  dataProtection: text(1, 400),
  liabilityLimit: MarketingQuantity,
  governingLawAndForum: marketingKnown(text(1, 300)),
});

/** The body of a proposal, one key per template section. */
export const MarketingProposalBody = z.strictObject({
  situation: Situation,
  approach: Approach,
  scopeOfWork: ScopeOfWork,
  assumptions: Assumptions,
  exclusions: marketingSection({
    items: z.array(text(1, 200)).min(1),
  }),
  timeline: Timeline,
  feesAndBilling: FeesAndBilling,
  changeControl: ChangeControl,
  governanceAndAiUse: Governance,
  terms: Terms,
});
export type MarketingProposalBody = z.infer<typeof MarketingProposalBody>;

/** The whole proposal: frame and body. */
export const MarketingProposal =
  marketingArtifact("proposal", MarketingProposalBody);
export type MarketingProposal = z.infer<typeof MarketingProposal>;

/** Template heading -> body key. */
export const MARKETING_PROPOSAL_SECTIONS = {
  "Situation": "situation",
  "Approach": "approach",
  "Scope of work": "scopeOfWork",
  "Assumptions": "assumptions",
  "Exclusions": "exclusions",
  "Timeline": "timeline",
  "Fees and billing": "feesAndBilling",
  "Change control": "changeControl",
  "Governance and AI use": "governanceAndAiUse",
  "Terms": "terms",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_PROPOSAL_HEADER = [] as const;
