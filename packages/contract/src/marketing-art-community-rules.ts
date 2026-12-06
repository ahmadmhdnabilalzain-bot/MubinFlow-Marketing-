import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import {
  MarketingOwner,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingReplyHandler } from "./marketing-fields-b5";
import { marketingArtifact } from "./marketing-envelope";

/** A reply window or deadline: a span of hours or minutes, or a word. */
export const MarketingResponseWindow = z.union([
  z.literal("at-once"),
  z.literal("same-day"),
  z.strictObject({
    value: z.number().int().min(1),
    unit: z.enum(["minutes", "hours"]),
    counts: z.enum(["duty-hours", "clock"]),
  }),
]);

const MatrixRow = z.strictObject({
  type: text(1, 80),
  handler: MarketingReplyHandler,
  window: MarketingResponseWindow,
  replyPattern: text(1, 160),
});

const Escalation = z.strictObject({
  level: z.number().int().min(1).max(4),
  who: z.array(MarketingOwner).min(1),
  route: text(1, 120),
  deadline: MarketingResponseWindow,
});

const AloneClass = z.strictObject({
  replyClass: text(1, 200),
  limits: text(1, 200),
  owner: MarketingOwner,
  endsOn: IsoDate,
});

const ScopeAndVoice = marketingSection({
  channelsAndLanguages: z.strictObject({
    channels: z.array(text(1, 60)).min(1),
    languages: z.array(Lang).min(1),
  }),
  dutyHours: z.strictObject({
    hours: marketingProse(400),
    cover: MarketingOwner,
    publicHolidays: text(1, 200),
  }),
  brandVoice: z.strictObject({
    tone: text(1, 120),
    use: z.array(text(1, 80)).length(3),
    avoid: z.array(text(1, 80)).length(3),
    arabicRegister: text(1, 200),
  }),
});

const Moderation = marketingSection({
  hideDeleteBlockReport: marketingProse(1500),
  keywordFilterList: z.strictObject({
    terms: marketingProse(600),
    reviewDate: IsoDate,
  }),
});

const Machine = marketingSection({
  sendAlone: marketingTable(AloneClass),
  never: z.array(text(1, 200)),
  safeStop: z.strictObject({
    who: z.array(MarketingOwner).min(1),
    howLogged: marketingProse(500),
  }),
});

/** The body of the community rules, one key per template section. */
export const MarketingCommunityRulesBody = z.strictObject({
  scopeAndVoice: ScopeAndVoice,
  responseMatrix: marketingTable(MatrixRow, { min: 1 }),
  moderationRules: Moderation,
  escalationPaths: marketingSection({
    levels: marketingTable(Escalation, { min: 1 }),
    outOfHoursRule: marketingProse(500),
  }),
  machineBoundaries: Machine,
});
export type MarketingCommunityRulesBody =
  z.infer<typeof MarketingCommunityRulesBody>;

/** The whole community rules document: frame and body. */
export const MarketingCommunityRules = marketingArtifact(
  "community-rules", MarketingCommunityRulesBody,
).superRefine((doc, ctx) => {
  const alone = doc.body.machineBoundaries.sendAlone.length > 0;
  const level = doc.envelope.release?.level;
  if (alone && level !== undefined && level !== 2) {
    ctx.addIssue({
      code: "custom",
      path: ["envelope", "release", "level"],
      message: "the machine sends alone at release level 2 only",
    });
  }
});
export type MarketingCommunityRules = z.infer<typeof MarketingCommunityRules>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_COMMUNITY_RULES_SECTIONS = {
  "Scope and voice": "scopeAndVoice",
  "Response matrix": "responseMatrix",
  "Moderation rules": "moderationRules",
  "Escalation paths": "escalationPaths",
  "Machine boundaries": "machineBoundaries",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_COMMUNITY_RULES_HEADER = [] as const;
