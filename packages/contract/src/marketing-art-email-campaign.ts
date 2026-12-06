import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingPercent,
  MarketingRef,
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
  sendNote: text(1, 200),
  objective: marketingProse(900),
});

const Inputs = marketingSection({
  artifacts: marketingTable(MarketingRef, { min: 1 }),
  missing: text(1, 300),
});

const Exclusion = z.strictObject({
  reason: text(1, 120),
  count: z.number().int().min(0),
});

const Audience = marketingSection({
  segment: marketingProse(500),
  segmentCount: z.number().int().min(0),
  exclusions: marketingTable(Exclusion),
  finalCount: z.number().int().min(0),
  consent: marketingProse(700),
  seedList: text(1, 300),
}).superRefine((a, ctx) => {
  const out = a.exclusions.reduce((n, e) => n + e.count, 0);
  if (a.segmentCount - out !== a.finalCount) {
    ctx.addIssue({
      code: "custom",
      path: ["finalCount"],
      message: "the segment less the exclusions is the final count",
    });
  }
});

const Message = marketingSection({
  sender: text(1, 300),
  content: marketingProse(2500),
  body: marketingProse(900),
  languageAndDirection: text(1, 300),
});

const SendPlan = marketingSection({
  schedule: marketingProse(900),
  releaseGate: marketingProse(900),
  stopRules: marketingProse(900),
  holdout: marketingOrNotApplicable(
    z.strictObject({ percent: MarketingPercent })),
});

const Measurement = marketingSection({
  primaryMetric: marketingProse(900),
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
  buildChecks: marketingProse(1200),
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
