// What an action does, typed by kind: the bodies that
// `marketingPayloadHash` hashes, and the conversation a reply refers to.
import { z } from "zod";
import { Money, Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { boundedText } from "./marketing-bounds";
import { MarketingCampaignCommon } from "./marketing-product-campaign";
import {
  MarketingAdPlatformId,
  MarketingClientId,
  MarketingPlatformId,
  marketingData,
} from "./marketing-product-ids";
import { boundedData } from "./marketing-product-ids";

const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/);

/** The replies the agents may send, by class (a reply-rules class). */
export const MarketingReplyClass = slug;

/** Take down a post that is public. */
export const MarketingRemovePostPayload = z.strictObject({
  type: z.literal("remove-post"),
  post: MarketingId,
  platformPostIdData: boundedData(200, "id"),
});

/** Hide or delete a comment, with the reply class that applies. */
export const MarketingModeratePayload = z.strictObject({
  type: z.literal("moderate"),
  conversation: MarketingId,
  message: MarketingId,
  how: z.enum(["hide", "delete"]),
  replyClass: MarketingReplyClass,
});

/** The fields of a campaign that may change. Never the total: raising
 * it is its own payload type. */
const Changes = MarketingCampaignCommon.pick({
  budget: true, schedule: true, audiences: true, placements: true,
  bidding: true, creative: true, tracking: true,
}).extend({ name: text(1, 120) }).partial()
  .refine((c) => Object.keys(c).length > 0,
    { message: "something changes" });

/** Change a campaign that exists. It never carries a total. */
export const MarketingUpdateCampaignPayload = z.strictObject({
  type: z.literal("update-campaign"),
  campaign: MarketingId,
  changes: Changes,
});

/** Raise a campaign's total: its own type, with the new total. */
export const MarketingRaiseTotalPayload = z.strictObject({
  type: z.literal("raise-campaign-total"),
  campaign: MarketingId,
  newTotal: Money,
});

/** Send one reply in a conversation. */
export const MarketingReplyPayload = z.strictObject({
  type: z.literal("reply"),
  conversation: MarketingId,
  words: text(1, 2000),
  replyClass: MarketingReplyClass,
});

/** Pause a campaign or a schedule, by id. */
export const MarketingPausePayload = z.strictObject({
  type: z.literal("pause"),
  target: z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("campaign"), id: MarketingId }),
    z.strictObject({ kind: z.literal("schedule"), id: MarketingId }),
  ]),
});

/** Create a campaign, paused: the stored spec by id, and its total,
 * repeated so the hash covers the money released. */
export const MarketingCampaignPayload = z.strictObject({
  type: z.literal("campaign"),
  spec: MarketingId,
  total: Money,
});

/** Create an audience: the stored spec by id. */
export const MarketingAudiencePayload = z.strictObject({
  type: z.literal("audience"),
  spec: MarketingId,
});

/** Boost a stored post on an ad platform: how much, for how long. */
export const MarketingBoostPayload = z.strictObject({
  type: z.literal("boost"),
  post: MarketingId,
  platform: MarketingAdPlatformId,
  amount: Money,
  days: z.number().int().min(1),
});

/** Activate a platform campaign at the total the platform enforces. */
export const MarketingActivatePayload = z.strictObject({
  type: z.literal("activate"),
  campaign: MarketingId,
  total: Money,
});

/** An email or WhatsApp campaign as it would be sent: who is named,
 * and what they would read. Consent is read when it goes, not here. */
export const MarketingSendPayload = z.strictObject({
  type: z.literal("send"),
  /** The sender's one-time claim: the same key, one send. */
  key: boundedText(1, 120, "id"),
  standingRelease: boundedText(1, 80, "id").optional(),
  channel: z.enum(["email", "whatsapp"]),
  campaign: boundedText(1, 120, "id"),
  audience: z.array(boundedText(1, 120, "id")).min(1),
  subject: marketingData(300).optional(),
  template: boundedText(1, 120, "id").optional(),
  words: marketingData(10_000),
});

/** Set the spending limit of an ad account. */
export const MarketingAccountLimitPayload = z.strictObject({
  type: z.literal("account-limit"),
  platform: MarketingAdPlatformId,
  limit: Money,
});

/** The bodies an agent may ask to have carried out. A send is not
 * one: it is kept by `message_send` alone. */
export const MarketingRequestPayloadBody = z.discriminatedUnion("type", [
  MarketingRemovePostPayload,
  MarketingModeratePayload,
  MarketingUpdateCampaignPayload,
  MarketingRaiseTotalPayload,
  MarketingReplyPayload,
  MarketingPausePayload,
  MarketingCampaignPayload,
  MarketingAudiencePayload,
  MarketingBoostPayload,
  MarketingActivatePayload,
  MarketingAccountLimitPayload,
]);

/** The payload bodies this record adds, by their `type`. */
export const MarketingPayloadBody = z.discriminatedUnion("type", [
  ...MarketingRequestPayloadBody.options,
  MarketingSendPayload,
]);
export type MarketingPayloadBody = z.infer<typeof MarketingPayloadBody>;

const Message = z.strictObject({
  id: MarketingId,
  direction: z.enum(["in", "out"]),
  wordsData: marketingData(5000),
  at: Timestamp,
});

/** A conversation with a customer on a platform, and its messages, so
 * that a reply can refer to it. The handle and the words are the
 * platform's and the customer's: data. Key: its id. */
export const MarketingConversation = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  platform: MarketingPlatformId,
  customerHandleData: marketingData(200),
  messages: z.array(Message).min(1),
});
export type MarketingConversation = z.infer<typeof MarketingConversation>;
