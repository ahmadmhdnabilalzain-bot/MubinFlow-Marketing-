// What a platform sends the module: a signed call-back.
import { z } from "zod";
import { Timestamp } from "./primitives";
import { MarketingId } from "./marketing-id";
import {
  MarketingClientId,
  MarketingPlatformId,
  marketingData,
} from "./marketing-product-ids";

/** The kinds of call-back. */
export const MarketingCallbackKind = z.enum([
  "comment", "message", "deauthorisation", "data-deletion", "other",
]);

/** A call-back event. The text and the account are the platform's, so
 * they are data, never instruction. Key: its id. */
export const MarketingCallbackEvent = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  platform: MarketingPlatformId,
  kind: MarketingCallbackKind,
  accountData: marketingData(200),
  textData: marketingData(5000).optional(),
  receivedAt: Timestamp,
  signatureVerified: z.literal(true),
}).superRefine((c, ctx) => {
  const talks = c.kind === "comment" || c.kind === "message";
  if (talks && !c.textData) {
    ctx.addIssue({ code: "custom", path: ["textData"],
      message: `a ${c.kind} carries its text` });
  }
});
export type MarketingCallbackEvent = z.infer<typeof MarketingCallbackEvent>;

/** The kinds of event that may call for a document that starts on an
 * event: every call-back kind, and two requests made in the app. */
export const MARKETING_TRIGGER_EVENT_KINDS = [
  ...MarketingCallbackKind.options,
  "client-request",
  "operator-request",
] as const;
export type MarketingTriggerEventKind =
  (typeof MARKETING_TRIGGER_EVENT_KINDS)[number];
