import { z } from "zod";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingEvidence,
  MarketingPerson,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

// TIGHTEN: no template field holds this; the example carries such content
const Notes = marketingProse(1500).optional();

const Snapshot = marketingSection({
  tradeName: text(1, 120),
  legalName: text(1, 160).optional(), // TIGHTEN: "Legal name, trade name"
  zone: z.enum(["mainland", "free-zone"]),
  licence: z.strictObject({
    status: z.enum(["held", "pending", "none"]),
    authority: text(1, 120).optional(), // TIGHTEN: "licence authority"
    number: text(1, 60).optional(), // TIGHTEN: "licence authority and number"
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

const GoalAndCeiling = marketingSection({
  metric: text(1, 120),
  baseline: z.number(),
  target: z.number(),
  targetDate: IsoDate.optional(), // TIGHTEN: "number, baseline, target, date"
  horizonMonths: z.number().int().min(1).optional(), // TIGHTEN: same line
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

const Budget = marketingSection({
  mediaMonthly: Money,
  agencyFee: Money.optional(), // TIGHTEN: "Media budget per month, agency fee"
  platformPayer: text(1, 120).optional(), // TIGHTEN: "who pays platforms"
  vatBasis: text(1, 200).optional(),
  verdict: z.enum(["workable", "tight", "unrealistic", "conditional"]),
  arithmetic: marketingProse(1200),
});

const Segment = z.strictObject({
  name: text(1, 120),
  description: marketingProse(600),
  trigger: text(1, 300).optional(), // TIGHTEN: "trigger to buy, objection"
  objection: text(1, 300).optional(), // TIGHTEN: same line
  label: MarketingEvidence,
});

const Competitor = z.strictObject({
  name: text(1, 160),
  kind: z.enum(["direct", "indirect", "aspirational"]),
  url: text(1, 200).optional(), // TIGHTEN: "name, url, why listed"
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
  tool: text(1, 80).optional(), // TIGHTEN: "name, tool, what fires it"
  firesOn: text(1, 200).optional(), // TIGHTEN: same line
  lastVerified: IsoDate.optional(), // TIGHTEN: "last verified"
});

const BaselineMeasure = z.strictObject({
  name: text(1, 120),
  value: marketingKnown(z.number()),
  unit: z.enum(["count", "aed", "percent", "stars"]),
  source: text(1, 200),
  window: text(1, 120).optional(), // TIGHTEN: "source and window for each"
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
  customers: marketingSection({
    segments: marketingTable(Segment, { min: 1 }),
    notes: Notes,
  }),
  competitors: marketingTable(Competitor),
  offerAndProcess: marketingSection({
    offers: z.array(text(1, 160)).min(1),
    enquiryChannels: z.array(
      z.enum(["phone", "whatsapp", "form", "email", "walk-in"])).min(1),
    hours: text(1, 200).optional(), // TIGHTEN: "response time, hours"
    notes: Notes,
  }),
  brandAndAssets: marketingSection({
    assets: marketingTable(Asset),
    // TIGHTEN: "Brand voice owner. Approval route for content"
    brandVoiceOwner: text(1, 80).optional(),
    approvalRoute: text(1, 300).optional(), // TIGHTEN: same line
    notes: Notes,
  }),
  channelsAndHistory: marketingSection({
    channels: marketingTable(Channel),
    conversionEvents: z.union([z.literal("none"),
      marketingTable(ConversionEvent, { min: 1 })]),
    notes: Notes,
  }),
  baseline: marketingSection({
    takenOn: IsoDate,
    measures: marketingTable(BaselineMeasure, { min: 1 }),
    trackingState: marketingProse(500),
    gaps: z.array(text(1, 300)),
  }),
  constraints: marketingSection({
    permits: marketingTable(Permit),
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
