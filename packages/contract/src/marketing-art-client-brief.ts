import { z } from "zod";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingEvidence,
  MarketingPerson,
  marketingProse,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Notes = marketingProse(1500).optional();

const Snapshot = z.strictObject({
  tradeName: text(1, 120),
  legalName: text(1, 160).optional(),
  zone: z.enum(["mainland", "free-zone"]),
  licence: z.strictObject({
    status: z.enum(["held", "pending", "none"]),
    authority: text(1, 120).optional(),
    number: text(1, 60).optional(),
  }),
  offer: text(1, 300),
  decisionMaker: MarketingPerson,
  dayToDay: MarketingPerson,
  approver: MarketingPerson.extend({
    turnaroundDays: z.number().int().min(0).optional(),
  }),
  contactLanguages: z.array(z.strictObject({
    who: text(1, 80),
    languages: z.array(Lang).min(1),
  })),
  serviceLines: z.array(text(1, 120)).min(1),
  startDate: IsoDate,
  markets: z.array(text(1, 80)).min(1),
  customerLanguages: z.array(Lang).min(1),
});

const GoalAndCeiling = z.strictObject({
  metric: text(1, 120),
  baseline: z.number(),
  target: z.number(),
  targetDate: IsoDate.optional(),
  horizonMonths: z.number().int().min(1).optional(),
  costCeiling: Money,
  ceilingLabel: MarketingEvidence,
  leadDefinition: z.strictObject({
    counts: marketingProse(500),
    excludes: marketingProse(500),
    label: MarketingEvidence,
  }),
  guardrails: z.array(text(1, 300)),
  notes: Notes,
}).refine((g) => g.targetDate !== undefined || g.horizonMonths !== undefined,
  { message: "give the target date or the horizon in months" });

const Budget = z.strictObject({
  mediaMonthly: Money,
  agencyFee: Money.nullable(),
  platformPayer: text(1, 120).optional(),
  vatBasis: text(1, 200).optional(),
  verdict: z.enum(["workable", "tight", "unrealistic", "conditional"]),
  arithmetic: marketingProse(1200),
});

const Segment = z.strictObject({
  name: text(1, 120),
  description: marketingProse(600),
  trigger: text(1, 300).optional(),
  objection: text(1, 300).optional(),
  label: MarketingEvidence,
});

const Competitor = z.strictObject({
  name: text(1, 160),
  kind: z.enum(["direct", "indirect", "aspirational"]),
  url: text(1, 200).optional(),
  why: text(1, 300),
  label: MarketingEvidence,
  copy: z.boolean().optional(),
});

const Asset = z.strictObject({
  item: text(1, 120),
  state: z.enum(["present", "poor", "missing"]),
  note: text(1, 300).optional(),
});

const Channel = z.strictObject({
  name: text(1, 120),
  status: text(1, 300),
  label: MarketingEvidence,
});

const ConversionEvent = z.strictObject({
  name: text(1, 120),
  tool: text(1, 80).optional(),
  firesOn: text(1, 200).optional(),
  lastVerified: IsoDate.optional(),
});

const BaselineMeasure = z.strictObject({
  name: text(1, 120),
  value: z.number().nullable(),
  unit: z.enum(["count", "aed", "percent", "stars"]),
  source: text(1, 200),
  window: text(1, 120).optional(),
  label: MarketingEvidence,
});

const Permit = z.strictObject({
  name: text(1, 160),
  status: z.enum(["held", "outstanding"]),
  number: text(1, 60).optional(),
});

/** The body of the client brief, one key per section of the template. */
export const MarketingClientBriefBody = z.strictObject({
  snapshot: Snapshot,
  businessGoal: marketingProse(2000),
  goalAndCeiling: GoalAndCeiling,
  budget: Budget,
  customers: z.strictObject({ segments: z.array(Segment).min(1),
    notes: Notes }),
  competitors: z.array(Competitor),
  offerAndProcess: z.strictObject({
    offers: z.array(text(1, 160)).min(1),
    enquiryChannels: z.array(
      z.enum(["phone", "whatsapp", "form", "email", "walk-in"])).min(1),
    hours: text(1, 200).optional(),
    notes: Notes,
  }),
  brandAndAssets: z.strictObject({
    assets: z.array(Asset),
    brandVoiceOwner: text(1, 80).optional(),
    approvalRoute: text(1, 300).optional(),
    notes: Notes,
  }),
  channelsAndHistory: z.strictObject({
    channels: z.array(Channel),
    conversionEvents: z.union([z.literal("none"), z.array(ConversionEvent)]),
    notes: Notes,
  }),
  baseline: z.strictObject({
    takenOn: IsoDate,
    measures: z.array(BaselineMeasure).min(1),
    trackingState: marketingProse(500),
    gaps: z.array(text(1, 300)),
  }),
  constraints: z.strictObject({
    permits: z.array(Permit),
    claimsRestrictions: z.array(text(1, 300)),
    notes: Notes,
  }),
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
  "2. Business goal": "businessGoal",
  "3. Goal, target, ceiling, lead definition": "goalAndCeiling",
  "4. Budget": "budget",
  "5. Customers": "customers",
  "6. Competitors": "competitors",
  "7. Offer and sales process": "offerAndProcess",
  "8. Brand and assets": "brandAndAssets",
  "9. Channels and history": "channelsAndHistory",
  "10. Baseline": "baseline",
  "11. Constraints and permits": "constraints",
} as const;
