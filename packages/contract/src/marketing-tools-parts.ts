// The tools of the newer parts: `brand_kit`,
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
  ad_build: ["ppc-specialist"],
  reply_send: ["social-media-manager"],
  comment_moderate: ["social-media-manager"],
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
