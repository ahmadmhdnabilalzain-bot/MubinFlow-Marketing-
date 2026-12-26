// One record for every consent: the question we sent the client about
// one exact thing, and what the client said to it. A page is keyed by
// its normalised address, a picture by the print of its bytes, a list by
// the list's print. Only code writes it.
import { z } from "zod";
import { MARKETING_URL_CHARS } from "./marketing-bounds";
import {
  boundedData, MarketingClientId, marketingData,
} from "./marketing-product-ids";
import { Timestamp } from "./primitives";

export const MARKETING_ASK_KINDS = ["page", "picture", "list"] as const;
export type MarketingAskKind = (typeof MARKETING_ASK_KINDS)[number];

/** `open`: not answered; `closed`: we wrote again first. Only `yes`
 * allows anything; `no` stays on its record for good. */
export const MARKETING_CONSENT_ANSWERS =
  ["open", "yes", "no", "unclear", "closed"] as const;
export type MarketingConsentAnswer =
  (typeof MARKETING_CONSENT_ANSWERS)[number];

export const MarketingConsent = z.strictObject({
  client: MarketingClientId,
  id: boundedData(60, "id"),
  kind: z.enum(MARKETING_ASK_KINDS),
  // bound: url: the longest address the tools open
  subject: z.string().min(1).max(MARKETING_URL_CHARS),
  /** The words of our message, as sent. */
  words: marketingData(4000),
  askedAt: Timestamp,
  /** How many messages each chat of the client held when it went out. */
  after: z.record(boundedData(120, "id"), z.number().int().min(0)),
  answer: z.enum(MARKETING_CONSENT_ANSWERS),
  /** What a no took out of the order's pictures: names, refs, prints. */
  took: z.array(marketingData(200)).optional(),
  /** What the client said, as typed. */
  reply: marketingData(4000).optional(),
});
export type MarketingConsent = z.infer<typeof MarketingConsent>;

/** The door's marks of an intake as it was last filed: what every way
 * out reads, without opening a file. Key: the order and service. */
export const MarketingPictureMarks = z.strictObject({
  client: MarketingClientId,
  order: marketingData(100),
  service: marketingData(60),
  at: Timestamp,
  uploads: z.array(z.strictObject({ name: marketingData(120),
    ref: boundedData(200, "id"), at: Timestamp,
    /** The page it was captured from, when it was. */
    page: z.string().max(MARKETING_URL_CHARS).optional(),
    allowed: z.boolean(), print: z.string().max(64),
    was: z.boolean().optional() })),
});
export type MarketingPictureMarks = z.infer<typeof MarketingPictureMarks>;

/** Our look at one picture, kept by the print of its bytes. */
export const MarketingPictureLook = z.strictObject({
  client: MarketingClientId,
  print: z.string().regex(/^[0-9a-f]{64}$/),
  privateData: z.boolean(),
  /** A real person's face. */
  face: z.boolean(),
  /** A child, or what could be one. */
  child: z.boolean(),
  at: Timestamp,
});
export type MarketingPictureLook = z.infer<typeof MarketingPictureLook>;
