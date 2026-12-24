// The needs of an order (LEDGER 5bw): every fact, decision, real thing
// to show, right or access a later step would otherwise have to guess,
// invent or come back for; and the real material that meets a need.
// The method is skills/client-onboarding/frameworks/needs-method.md;
// the code holds only the gates.
import { z } from "zod";
import { boundedData, marketingData } from "./marketing-product-ids";
import { Timestamp } from "./primitives";

/** One way to meet a need: already known, found by our own look, asked
 * of the client, decided by a named agent, or it cannot be had and the
 * work goes round it openly. */
export const MARKETING_NEED_WAYS = ["known", "found", "ask", "agent",
  "cannot"] as const;

export const MarketingNeed = z.strictObject({
  id: boundedData(40, "id"),
  what: marketingData(300),
  /** The later step that uses it. */
  step: marketingData(100),
  why: marketingData(300),
  /** What happens without it. */
  without: marketingData(300),
  /** Concepts do not start while a must-have is open. */
  must: z.boolean(),
  way: z.enum(MARKETING_NEED_WAYS),
  status: z.enum(["open", "met"]),
  /** The agent that decides, when `way` is `agent`. */
  by: marketingData(60).optional(),
  /** How the work goes round it openly, when `way` is `cannot`. */
  around: marketingData(400).optional(),
  /** What the client told, shown to them before they approve. */
  answer: marketingData(300).optional(),
  /** A real file must be held for it, not only words. */
  file: z.boolean().optional(),
});
export type MarketingNeed = z.infer<typeof MarketingNeed>;

/** One thing a client's file says that would be published: confirmed in
 * the client's own words, or dropped. `none`: the file says nothing. */
export const MarketingClaim = z.strictObject({
  file: marketingData(120),
  claim: marketingData(300),
  answer: marketingData(400).optional(),
  dropped: z.boolean().optional(),
});
export type MarketingClaim = z.infer<typeof MarketingClaim>;

/** One thing a plan needs: the client's own words for it, or their
 * words saying they do not know (`unknown`). */
export const MarketingBasic = z.strictObject({
  said: marketingData(400),
  unknown: z.boolean().optional(),
});
export type MarketingBasic = z.infer<typeof MarketingBasic>;

/** What an agent that looked at a file saw in it. */
export const MarketingUploadLook = z.strictObject({
  /** What the picture shows, in a line. */
  shows: marketingData(400),
  /** It is the client's own product, work, place or people. */
  own: z.boolean(),
  /** Sharp and large enough at the size it will be shown. */
  sharp: z.boolean(),
  /** Holds real people's names, figures or other private data. */
  privateData: z.boolean(),
  note: marketingData(400, 0).optional(),
});
export type MarketingUploadLook = z.infer<typeof MarketingUploadLook>;

/** A file that meets a need, with where it came from and the client's
 * permission in the client's own words. */
export const MarketingMaterial = z.strictObject({
  need: boundedData(40, "id"),
  name: marketingData(120),
  ref: boundedData(200, "id"),
  source: z.enum(["client-upload", "public-capture"]),
  at: Timestamp,
  /** `public-capture`: the address captured. */
  address: boundedData(400, "url").optional(),
  /** `public-capture`: the client's own words that allowed it. */
  permission: marketingData(400).optional(),
});
export type MarketingMaterial = z.infer<typeof MarketingMaterial>;
