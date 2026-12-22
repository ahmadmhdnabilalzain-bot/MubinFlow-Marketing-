// The tools of the newer parts: `brand_kit`, `message_send`,
// `ad_build`, `reply_send`, `comment_moderate` and `hour_to_post`.
// The caller and the client are the host's; each input names the
// signed document it rests on and a key that makes the call act once.
import { z } from "zod";
import { Money, text } from "./primitives";
import { MarketingRef } from "./marketing-fields";
import { MarketingId } from "./marketing-id";
import {
  MarketingClientId, MarketingPlatformId, marketingData,
} from "./marketing-product-ids";
import { MarketingReplyClass } from "./marketing-product-payload";
import { MarketingStandingReleaseRecordId }
  from "./marketing-standing-release";
import { MarketingMakeKey } from "./marketing-tools-make";

/** The roles that may call each of these tools. */
export const MARKETING_PARTS_CALLERS = {
  brand_kit: ["graphic-designer"],
  message_send: ["crm-email-specialist"],
  ad_build: ["ppc-specialist"],
  reply_send: ["community-manager"],
  comment_moderate: ["community-manager"],
  hour_to_post: ["social-media-manager"],
} as const;

/** The most people one send may name. */
export const MARKETING_SEND_MAX = 1000;

const client = MarketingClientId;
const standing = MarketingStandingReleaseRecordId.optional();
const only = (id: string) => MarketingRef.refine(
  (r) => r.artifact === id, { message: `a ${id}` });

/** The graphic designer's identity decision as data (the package
 * checks it and gives its own reasons), under the signed guidelines. */
export const MarketingBrandKitInput = z.strictObject({
  client, key: MarketingMakeKey,
  decision: only("brand-guidelines"),
  identity: z.record(z.string(), z.json()),
});
export type MarketingBrandKitInput = z.infer<typeof MarketingBrandKitInput>;

type Send = { channel: string; subject?: string | undefined;
  template?: string | undefined };

function checkSend(v: Send, ctx: z.RefinementCtx) {
  const email = v.channel === "email";
  if (email && v.subject === undefined) {
    ctx.addIssue({ code: "custom", path: ["subject"],
      message: "an email has a subject" });
  }
  if (!email && v.template === undefined) {
    ctx.addIssue({ code: "custom", path: ["template"],
      message: "a WhatsApp message is a named template" });
  }
  if (email && v.template !== undefined) {
    ctx.addIssue({ code: "custom", path: ["template"],
      message: "only a WhatsApp message has a template" });
  }
}

/** An email or WhatsApp campaign from a signed plan, to customers
 * named by id; the host reads their consent. */
export const MarketingMessageSendInput = z.strictObject({
  client, key: MarketingMakeKey,
  campaign: only("email-campaign"),
  channel: z.enum(["email", "whatsapp"]),
  flow: z.boolean().optional(),
  audience: z.array(z.string().regex(/^[a-z0-9][a-z0-9-]{1,62}$/))
    // bound: security: how many people one send may reach
    .min(1).max(MARKETING_SEND_MAX),
  subject: text(1, 200).optional(),
  template: z.string().regex(/^[a-z0-9_]{1,80}$/).optional(),
  body: marketingData(5000),
  standingRelease: standing,
}).superRefine(checkSend);
export type MarketingMessageSendInput =
  z.infer<typeof MarketingMessageSendInput>;

type Ad = { act: string; spec?: string | undefined;
  campaign?: string | undefined };

function checkAd(v: Ad, ctx: z.RefinementCtx) {
  const build = v.act === "build";
  const [need, other] = build ? ["spec", "campaign"] as const
    : ["campaign", "spec"] as const;
  if (v[need] === undefined) {
    ctx.addIssue({ code: "custom", path: [need],
      message: `${build ? "a build" : "a switch-on"} names its ${need}` });
  }
  if (v[other] !== undefined) {
    ctx.addIssue({ code: "custom", path: [other],
      message: `only ${build ? "a switch-on" : "a build"} has this` });
  }
}

/** A paid campaign from a signed paid-media plan, made paused; or
 * its switching on, which spends and is judged as spending. */
export const MarketingAdBuildInput = z.strictObject({
  client, plan: only("paid-media-plan"),
  act: z.enum(["build", "switch-on"]),
  spec: MarketingId.optional(), campaign: MarketingId.optional(),
  total: Money, standingRelease: standing,
}).superRefine(checkAd);
export type MarketingAdBuildInput = z.infer<typeof MarketingAdBuildInput>;

/** A reply in a conversation, under the client's signed rules. */
export const MarketingReplySendInput = z.strictObject({
  client, rules: only("community-rules"),
  conversation: MarketingId, words: text(1, 2000),
  replyClass: MarketingReplyClass, standingRelease: standing,
});
export type MarketingReplySendInput =
  z.infer<typeof MarketingReplySendInput>;

/** Hiding or deleting a comment, under the client's signed rules. */
export const MarketingCommentModerateInput = z.strictObject({
  client, rules: only("community-rules"),
  conversation: MarketingId, message: MarketingId,
  how: z.enum(["hide", "delete"]), replyClass: MarketingReplyClass,
  standingRelease: standing,
});
export type MarketingCommentModerateInput =
  z.infer<typeof MarketingCommentModerateInput>;

/** The hours to post on for a platform, computed, with the route. */
export const MarketingHourToPostInput = z.strictObject({
  client, platform: MarketingPlatformId,
});
export type MarketingHourToPostInput =
  z.infer<typeof MarketingHourToPostInput>;
