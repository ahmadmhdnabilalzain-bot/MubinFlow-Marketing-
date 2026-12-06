// Two records the services keep so that a replay is known and an
// action is carried out as it was released.
import { z } from "zod";
import { Timestamp } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingActionPayload } from "./marketing-product-action";
import { marketingPayloadHash } from "./marketing-product-hash";
import { MarketingClientId } from "./marketing-product-ids";
import {
  MarketingPayloadBody,
  MarketingReplyClass,
} from "./marketing-product-payload";

/** What was concluded when a comment or message was first classified,
 * kept so that a replay is known: whether the classification worked,
 * the reply class, a key derived from the words (never the words) and
 * when. Key: the event. Never changed after it is made. */
export const MarketingClassification = z.strictObject({
  client: MarketingClientId,
  event: MarketingId,
  status: z.enum(["ok", "failed"]),
  replyClass: MarketingReplyClass,
  textKey: MarketingId,
  at: Timestamp,
});
export type MarketingClassification = z.infer<typeof MarketingClassification>;

/** The body of an action's payload as it was released: the reference
 * the action holds, and the body that reference names. The reference's
 * hash is the hash of this body, so the body cannot change after a
 * person released it. Key: the reference's id. Never changed after it
 * is made. */
export const MarketingStoredPayload = z.strictObject({
  client: MarketingClientId,
  ref: MarketingActionPayload,
  body: MarketingPayloadBody,
}).superRefine((p, ctx) => {
  if (p.ref.type !== p.body.type) {
    ctx.addIssue({ code: "custom", path: ["ref", "type"],
      message: "the reference names the type of the body" });
  } else if (p.ref.hash !== marketingPayloadHash(p.ref.type, p.body)) {
    ctx.addIssue({ code: "custom", path: ["ref", "hash"],
      message: "the reference holds the hash of the body" });
  }
});
export type MarketingStoredPayload = z.infer<typeof MarketingStoredPayload>;
