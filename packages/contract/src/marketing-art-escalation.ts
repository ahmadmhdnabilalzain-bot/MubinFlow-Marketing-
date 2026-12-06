import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingOwner,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingDateTime } from "./marketing-fields-b7b";
import { marketingArtifact } from "./marketing-envelope";

const Unknown = z.strictObject({
  what: text(1, 300),
  owner: MarketingOwner,
  by: IsoDate,
});

const Option = z.strictObject({
  label: text(1, 20),
  description: marketingProse(600),
  cost: Money,
  risk: text(1, 300),
  clientEffect: text(1, 300),
  teamEffect: text(1, 300),
});

const Event = z.strictObject({
  when: MarketingDateTime,
  whatHappened: text(1, 300),
  evidence: text(1, 300),
});

const Impact = marketingSection({
  money: z.strictObject({ amount: Money, basis: marketingProse(700) }),
  timeDays: z.strictObject({
    days: z.number().min(0), basis: marketingProse(300),
  }),
  reach: z.strictObject({
    customers: z.number().int().min(0), basis: marketingProse(300),
  }),
  healthScore: z.strictObject({
    before: z.number().int().min(0).max(100),
    after: z.number().int().min(0).max(100),
    basis: text(1, 300),
  }),
  renewalRisk: z.strictObject({
    level: z.enum(["low", "medium", "high"]), basis: marketingProse(300),
  }),
});

/** The body of the escalation note, one key per template section. */
export const MarketingEscalationBody = z.strictObject({
  issue: marketingSection({
    what: marketingProse(1200),
    severity: z.enum(["red", "amber"]),
  }),
  impact: Impact,
  knownAndUnknown: marketingSection({
    known: z.array(marketingProse(600)).min(1),
    unknown: marketingTable(Unknown),
  }),
  toldToTheClient: marketingSection({
    words: marketingProse(800),
    speaker: MarketingOwner,
    when: MarketingDateTime,
    channel: text(1, 80),
    writtenRecap: marketingSection({
      sent: MarketingDateTime,
      channel: text(1, 80),
    }),
  }),
  options: marketingTable(Option, { min: 2, max: 4 }),
  recommendation: marketingSection({
    option: text(1, 20),
    why: marketingProse(800),
    sayToClient: marketingProse(600),
    preventionStarted: marketingProse(800),
  }),
  timeline: marketingTable(Event, { min: 1 }),
}).superRefine((b, ctx) => {
  const labels = b.options.map((o) => o.label);
  if (!labels.includes(b.recommendation.option)) {
    ctx.addIssue({ code: "custom", path: ["recommendation", "option"],
      message: "the recommended option is one of the options" });
  }
});
export type MarketingEscalationBody =
  z.infer<typeof MarketingEscalationBody>;

/** The whole escalation note: frame and body. */
export const MarketingEscalation =
  marketingArtifact("escalation", MarketingEscalationBody);
export type MarketingEscalation = z.infer<typeof MarketingEscalation>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_ESCALATION_SECTIONS = {
  "Issue": "issue",
  "Impact": "impact",
  "Known and unknown": "knownAndUnknown",
  "Told to the client": "toldToTheClient",
  "Options": "options",
  "Recommendation": "recommendation",
  "Timeline": "timeline",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_ESCALATION_HEADER = [] as const;
