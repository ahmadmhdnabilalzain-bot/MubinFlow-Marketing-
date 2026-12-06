import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingPercent,
  MarketingRef,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import {
  MarketingGulfTime,
  marketingOrNotApplicable,
} from "./marketing-fields-b6a";
import { MarketingAgentId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";

const Campaign = marketingSection({
  id: text(1, 40),
  name: text(1, 200),
  channel: z.enum(["email", "whatsapp", "sms", "mixed"]),
  sendAt: MarketingGulfTime,
  objective: z.strictObject({
    outcome: marketingProse(500),
    decision: marketingProse(500),
  }),
});

const MissingInput = z.strictObject({
  item: text(1, 200),
  request: text(1, 300),
  owner: MarketingOwner,
});

const Inputs = marketingSection({
  artifacts: marketingTable(MarketingRef, { min: 1 }),
  missing: marketingTable(MissingInput),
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
  consent: z.strictObject({
    basis: marketingProse(500),
    proof: text(1, 300),
  }),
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

const Version = z.strictObject({
  language: z.enum(["en", "ar"]),
  template: text(1, 80),
  category: z.enum(["marketing", "utility", "authentication"]),
  variables: z.array(text(1, 40)),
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
    url: marketingKnown(z.url()),
    utm: z.strictObject({
      source: text(1, 60),
      medium: text(1, 60),
      campaign: text(1, 60),
    }),
  }),
  languageAndDirection: z.strictObject({
    languages: z.array(z.enum(["en", "ar"])).min(1),
    arabicRightToLeft: z.boolean(),
  }),
});

const SendPlan = marketingSection({
  schedule: marketingProse(500),
  timeZone: text(1, 60),
  frequencyCap: text(1, 200),
  releaseGate: z.strictObject({
    threshold: MarketingMeasure,
    releaser: MarketingOwner,
  }),
  stopRules: z.strictObject({
    thresholds: marketingProse(500),
    safeStop: marketingProse(400),
  }),
  holdout: marketingOrNotApplicable(
    z.strictObject({ percent: MarketingPercent })),
});

const Measurement = marketingSection({
  primaryMetric: marketingProse(500),
  guardrails: marketingProse(400),
  windowDays: z.number().int().min(1),
  readDate: IsoDate,
  reportTo: MarketingAgentId,
});

/** The body of an email or WhatsApp campaign build sheet. */
export const MarketingEmailCampaignBody = z.strictObject({
  campaign: Campaign,
  inputs: Inputs,
  audience: Audience,
  message: Message,
  buildChecks: marketingTable(text(1, 300), { min: 1 }),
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
