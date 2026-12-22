import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingCount,
  MarketingGulfTime,
  MarketingMeasure,
  MarketingOwner,
  MarketingPercent,
  MarketingRef,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";
import { boundedText } from "./marketing-bounds";

const Campaign = marketingSection({
  id: boundedText(1, 40, "id"),
  name: text(1, 200),
  channel: z.enum(["email", "whatsapp", "sms", "mixed"]),
  send: z.strictObject({
    at: MarketingGulfTime,
    batching: text(1, 200).optional(),
  }),
  objective: marketingProse(500),
  decision: marketingProse(500),
  funnel: marketingProse(700),
});

const MissingInput = z.strictObject({
  item: text(1, 200),
  requestedFrom: MarketingOwner,
  date: IsoDate,
});

const Inputs = marketingSection({
  artifacts: marketingTable(MarketingRef, { min: 1 }),
  notes: marketingProse(700),
  missing: marketingOrNotApplicable(
    marketingTable(MissingInput, { min: 1 })),
});

const Exclusion = z.strictObject({
  reason: text(1, 120),
  count: z.number().int().min(0),
});

const Audience = marketingSection({
  segment: z.strictObject({
    rule: marketingProse(500),
    source: text(1, 200),
    count: z.number().int().min(0),
  }),
  exclusions: marketingTable(Exclusion),
  finalCount: z.number().int().min(0),
  consentBasis: marketingProse(500),
  consentProof: marketingProse(500),
  seedList: marketingTable(z.strictObject({
    recipient: text(1, 120),
    device: text(1, 120),
  }), { min: 1 }),
}).superRefine((a, ctx) => {
  const out = a.exclusions.reduce((n, e) => n + e.count, 0);
  if (a.segment.count - out !== a.finalCount) {
    ctx.addIssue({
      code: "custom",
      path: ["finalCount"],
      message: "the segment less the exclusions is the final count",
    });
  }
});

const Delivery = z.union([
  z.strictObject({
    template: text(1, 80),
    category: z.enum(["marketing", "utility", "authentication"]),
    variables: z.array(text(1, 80)),
  }),
  z.strictObject({ subject: text(1, 200), preview: text(1, 200) }),
]);

const Version = z.strictObject({
  language: z.enum(["en", "ar"]),
  delivery: Delivery,
  text: marketingProse(900),
});

const Message = marketingSection({
  sender: z.strictObject({
    name: text(1, 120),
    address: text(1, 200),
    replyTo: text(1, 200),
  }),
  versions: marketingTable(Version, { min: 1 }),
  body: z.strictObject({
    callToAction: text(1, 120),
    url: z.url(),
  }),
  utm: z.strictObject({
    source: text(1, 60),
    medium: text(1, 60),
    campaign: text(1, 80),
  }),
  buttons: marketingTable(z.strictObject({
    button: text(1, 80),
    action: text(1, 200),
  })),
  languageAndDirection: z.strictObject({
    languages: z.array(z.enum(["en", "ar"])).min(1),
    arabicRightToLeft: z.boolean(),
    variant: text(1, 200).optional(),
  }),
});

const SendPlan = marketingSection({
  schedule: text(1, 300),
  timeZone: boundedText(1, 60, "id"),
  frequencyCap: text(1, 200),
  releaseGate: z.strictObject({
    threshold: MarketingCount,
    releaser: MarketingOwner,
  }),
  stopRules: z.strictObject({
    thresholds: marketingProse(500),
    safeStop: marketingProse(400),
  }),
  holdout: marketingOrNotApplicable(
    z.strictObject({ percent: MarketingPercent })),
  handOver: z.strictObject({
    goesTo: text(1, 200),
    responseTime: MarketingMeasure,
    handedToPerson: text(1, 200),
  }),
});

const Measurement = marketingSection({
  primaryMetric: marketingProse(500),
  guardrails: marketingProse(400),
  windowDays: z.number().int().min(1),
  readDate: IsoDate,
  reportTo: MarketingAgentId,
  sourceField: z.strictObject({
    source: text(1, 60),
    campaign: text(1, 80),
  }),
});

/** The body of an email or WhatsApp campaign build sheet. */
export const MarketingEmailCampaignBody = z.strictObject({
  campaign: Campaign,
  inputs: Inputs,
  audience: Audience,
  message: Message,
  buildChecks: marketingTable(z.strictObject({
    check: text(1, 80),
    detail: text(1, 300),
  }), { min: 1 }),
  sendPlan: SendPlan,
  measurement: Measurement,
});
export type MarketingEmailCampaignBody =
  z.infer<typeof MarketingEmailCampaignBody>;

/** The whole email or WhatsApp campaign build sheet: frame and body. */
export const MarketingEmailCampaign =
  marketingArtifact("email-campaign", MarketingEmailCampaignBody);
export type MarketingEmailCampaign = z.infer<typeof MarketingEmailCampaign>;

/** Template heading -> body key. */
export const MARKETING_EMAIL_CAMPAIGN_SECTIONS = {
  "Campaign": "campaign",
  "Inputs": "inputs",
  "Audience": "audience",
  "Message": "message",
  "Build checks": "buildChecks",
  "Send plan": "sendPlan",
  "Measurement": "measurement",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_EMAIL_CAMPAIGN_HEADER = [] as const;
