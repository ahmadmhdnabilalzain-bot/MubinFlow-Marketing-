// Ids and small shared shapes for the records of the self-serve
// product. Money charged to a client is `Money` (AED); a provider's
// cost is `MarketingUsdMicros`; a secret is never held, only a ref.
import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";

/** The twelve kinds of content a client may tick. */
export const MarketingContentKind = z.enum([
  "short-video", "carousel", "image", "customer-content", "text",
  "long-video", "infographic", "interactive", "testimonial", "article",
  "story", "shoppable",
]);
export type MarketingContentKind = z.infer<typeof MarketingContentKind>;

/** A platform the module reaches through its own connector. */
export const MarketingPlatformId = z.enum([
  "instagram", "facebook", "tiktok", "x", "youtube", "linkedin",
  "snapchat", "google-business-profile", "meta-ads", "tiktok-ads",
  "google-ads", "linkedin-ads", "snapchat-ads", "x-ads",
  "google-analytics", "search-console", "tag-manager",
]);
export type MarketingPlatformId = z.infer<typeof MarketingPlatformId>;

/** How a platform is reached: one setting per platform and client. */
export const MarketingWayIn = z.enum([
  "operator-app", "scheduling-platform", "client-key",
]);
export type MarketingWayIn = z.infer<typeof MarketingWayIn>;

/** What a signed-in person is. An agent id is never a role. */
export const MarketingRole = z.enum([
  "client-owner", "client-member", "operator",
]);
export type MarketingRole = z.infer<typeof MarketingRole>;

/** The kinds of media a provider makes. */
export const MarketingMediaKind = z.enum([
  "image", "video", "voice", "sound", "music",
]);
export type MarketingMediaKind = z.infer<typeof MarketingMediaKind>;

/** The client a record belongs to (as in the stage 2 envelope). */
export const MarketingClientId = text(1, 120);

/** A provider's cost: whole millionths of a US dollar, never a float. */
export const MarketingUsdMicros = z.number().int().min(0)
  .max(Number.MAX_SAFE_INTEGER);
export type MarketingUsdMicros = z.infer<typeof MarketingUsdMicros>;

/** A positive decimal as a string, so no float carries money. */
export const MarketingDecimal = z.string()
  .regex(/^\d{1,9}(\.\d{1,8})?$/)
  .refine((v) => Number(v) > 0, { message: "must be above zero" });

/** An exchange rate: the decimal, the day it holds for, its source. */
export const MarketingRate = z.strictObject({
  rate: MarketingDecimal,
  date: IsoDate,
  source: text(1, 200),
});
export type MarketingRate = z.infer<typeof MarketingRate>;

/** A SHA-256 hash in lower-case hex. */
export const MarketingHash = z.string().regex(/^[0-9a-f]{64}$/);

/** An opaque id the Secrets port understands; never the secret. */
export const MarketingSecretRef = z.string()
  .regex(/^[A-Za-z0-9_.:-]{8,120}$/);

/** A stored file's reference: never a web address a provider lends. */
export const MarketingFileRef = text(1, 300).refine(
  (v) => !/^[a-z][a-z0-9+.-]*:\/\//i.test(v) && !/[?&](sig|token|key|expires)/i
    .test(v),
  { message: "a stored reference, not a provider's temporary address" });

/** An amount of dirhams above zero. */
export const MarketingPositiveMoney = Money.refine(
  (v) => Number(v) > 0, { message: "must be above zero" });

/** A signed-in person with the role they hold. */
export const MarketingSigner = z.strictObject({
  userId: text(1, 80),
  name: text(1, 80),
  role: MarketingRole,
});
export type MarketingSigner = z.infer<typeof MarketingSigner>;

const DATA = new RegExp("^[^\\u0000-\\u0008\\u000b-\\u001f" +
  "\\u007f-\\u009f\\u202a-\\u202e\\u2066-\\u2069]*$");

/** Text from outside. Use only for fields whose name ends `Data`. */
export function marketingData(max: number, min = 1) {
  return z.string().trim().min(min).max(max).regex(DATA);
}

/** The same amount: compares two `Money` strings by cents. */
export function sameMoney(a: string, b: string): boolean {
  return Math.round(Number(a) * 100) === Math.round(Number(b) * 100);
}
