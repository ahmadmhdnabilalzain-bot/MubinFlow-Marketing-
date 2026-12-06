// A customer of a client and what they consented to. The People port is
// off in the first version; these are the least the consent rules need.
import { z } from "zod";
import { Timestamp } from "./primitives";
import {
  MarketingClientId,
  MarketingFileRef,
  marketingData,
} from "./marketing-product-ids";

/** How a customer is reached. */
export const MarketingReachChannel = z.enum([
  "email", "phone", "whatsapp", "sms",
]);

/** A customer of a client: who, and how they are reached. The name and
 * the address are the client's data. Key: client and id. */
export const MarketingCustomer = z.strictObject({
  client: MarketingClientId,
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,62}$/),
  nameData: marketingData(120),
  reach: z.strictObject({
    channel: MarketingReachChannel,
    addressData: marketingData(200),
  }),
});
export type MarketingCustomer = z.infer<typeof MarketingCustomer>;

/** What a customer may consent to. */
export const MarketingConsentKind = z.enum([
  "marketing-email", "marketing-messages", "content-use",
  "data-processing",
]);

/** One consent: which, given when and how, withdrawn when. Key: client,
 * customer and kind. */
export const MarketingCustomerConsent = z.strictObject({
  client: MarketingClientId,
  customer: z.string().regex(/^[a-z0-9][a-z0-9-]{1,62}$/),
  consent: MarketingConsentKind,
  givenAt: Timestamp,
  how: z.enum(["written", "form", "message", "double-opt-in",
    "recorded-spoken"]),
  evidence: MarketingFileRef.optional(),
  withdrawnAt: Timestamp.optional(),
}).refine((c) => !c.withdrawnAt
  || Date.parse(c.withdrawnAt) >= Date.parse(c.givenAt),
{ message: "withdrawn after it was given", path: ["withdrawnAt"] });
export type MarketingCustomerConsent =
  z.infer<typeof MarketingCustomerConsent>;
