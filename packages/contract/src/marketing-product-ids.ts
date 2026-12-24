// Ids and small shared shapes for the records of the self-serve
// product. Money charged to a client is `Money` (AED); a provider's
// cost is `MarketingUsdMicros`; a secret is never held, only a ref.
import { z } from "zod";
import { IsoDate, MARKETING_RUNAWAY_CHARS, Money, Timestamp, text }
  from "./primitives";
import type { MarketingBound } from "./marketing-bounds";
import { MarketingId } from "./marketing-id";
import { boundedText } from "./marketing-bounds";

/** The twelve kinds of content a client may tick. */
export const MarketingContentKind = z.enum([
  "short-video", "carousel", "image", "customer-content", "text",
  "long-video", "infographic", "interactive", "testimonial", "article",
  "story", "shoppable",
]);
export type MarketingContentKind = z.infer<typeof MarketingContentKind>;

/** What must be linked before a kind may be planned (4c): a shoppable
 * piece points at the client's own catalogue, so without a linked one
 * the kind is left out and the plan says why. */
export const MARKETING_KIND_NEEDS: Partial<
  Record<MarketingContentKind, "catalogue">> = { shoppable: "catalogue" };

/** The ticked kinds that a plan cannot use for want of a catalogue. */
export function marketingKindsWithoutCatalogue(
  kinds: readonly MarketingContentKind[], catalogueLinked: boolean,
): MarketingContentKind[] {
  return catalogueLinked ? []
    : kinds.filter((k) => MARKETING_KIND_NEEDS[k] === "catalogue");
}

/** A platform the module reaches through its own connector. */
export const MarketingPlatformId = z.enum([
  "instagram", "facebook", "tiktok", "x", "youtube", "linkedin",
  "snapchat", "google-business-profile", "threads", "pinterest",
  "meta-ads", "tiktok-ads",
  "google-ads", "linkedin-ads", "snapchat-ads", "x-ads", "pinterest-ads",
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
  "image", "video", "voice", "sound", "music", "model",
]);
export type MarketingMediaKind = z.infer<typeof MarketingMediaKind>;

/** The client a record belongs to: a slug, as the host names it. */
export const MarketingClientId = z.string()
  .regex(/^[a-z0-9][a-z0-9-]{1,62}$/);

/** A provider's cost: whole millionths of a US dollar, never a float. */
export const MarketingUsdMicros = z.number().int().min(0)
  .max(Number.MAX_SAFE_INTEGER);
export type MarketingUsdMicros = z.infer<typeof MarketingUsdMicros>;

/** A positive decimal as a string, so no float carries money. */
export const MarketingDecimal = z.string()
  .regex(/^\d{1,9}(\.\d{1,8})?$/)
  .refine((v) => Number(v) > 0, { message: "must be above zero" });

/** A percentage from 0 to 100 as a decimal string, e.g. "5". */
export const MarketingRatePercent = z.string()
  .regex(/^\d{1,3}(\.\d{1,4})?$/)
  .refine((v) => Number(v) <= 100, { message: "at most 100" });

/** An exchange rate: AED per one US dollar, its day and its source. */
export const MarketingRate = z.strictObject({
  aedPerUsd: MarketingDecimal,
  date: IsoDate,
  source: text(1, 200),
});
export type MarketingRate = z.infer<typeof MarketingRate>;

/** A SHA-256 hash in lower-case hex. */
export const MarketingHash = z.string().regex(/^[0-9a-f]{64}$/);

/** An opaque id the Secrets port understands; never a provider token. */
export const MarketingSecretRef = z.string()
  .regex(/^secret:[a-z0-9-]{1,40}:[A-Za-z0-9_-]{4,80}$/);

/** A named still of a film, in seconds: what the frame-rate rule reads
 * as planned and not as a freeze. */
export const MarketingHolds = z.array(z.strictObject({
  from: z.number().min(0).max(3600), to: z.number().min(0).max(3600),
  // bound: guard: a timeline holds at most 200 clips
  name: z.string().min(1).max(80) })).max(200);

/** A stored file: a relative path from a safe set, never an address. */
// bound: path
export const MarketingFileRef = z.string().max(300)
  .regex(/^(?!\/)(?!.*\.\.)[a-z0-9_./-]+$/);

/** An AED amount that may be negative (a margin or a difference), in
 * the same decimal form as `Money` with an optional leading minus. */
export const MarketingSignedMoney = z.string()
  .regex(/^-?\d{1,9}\.\d{2}$/)
  .refine((v) => v !== "-0.00", { message: "zero has no sign" });

/** An amount of dirhams above zero. */
export const MarketingPositiveMoney = Money.refine(
  (v) => Number(v) > 0, { message: "must be above zero" });

/** A signed-in person with the role they hold. */
export const MarketingSigner = z.strictObject({
  userId: boundedText(1, 80, "id"),
  name: text(1, 80),
  role: MarketingRole,
});
export type MarketingSigner = z.infer<typeof MarketingSigner>;

const DATA = new RegExp("^[^\\u0000-\\u0008\\u000b-\\u001f" +
  "\\u007f-\\u009f\\u202a-\\u202e\\u2066-\\u2069]*$");

/** Text from outside. Use only for fields whose name ends `Data`. */
export function marketingData(aim: number, min = 1) {
  return z.string().trim().min(min).max(MARKETING_RUNAWAY_CHARS)
    .regex(DATA).meta({ aim });
}

/** Outside text with a real maximum (see marketing-bounds). */
export function boundedData(max: number, why: MarketingBound, min = 1) {
  // bound: id: the helper; the reason is the caller's `why`
  return z.string().trim().min(min).max(max).regex(DATA)
    .meta({ bound: why });
}

/** The same amount: compares two `Money` strings by cents. */
export function marketingSameMoney(a: string, b: string): boolean {
  return Math.round(Number(a) * 100) === Math.round(Number(b) * 100);
}

/** The advertising platforms: where campaigns and spend live. */
export const MarketingAdPlatformId = z.enum([
  "meta-ads", "tiktok-ads", "google-ads", "linkedin-ads", "snapchat-ads",
  "x-ads", "pinterest-ads",
]);
export type MarketingAdPlatformId = z.infer<typeof MarketingAdPlatformId>;

/** One kind of call inside a piece; `render` is made by the studio
 * and is never bought, so it costs nothing and has no attempt limit
 * of 4k. */
export const MarketingMediaStep = z.enum([
  "generate", "edit", "extend", "upscale", "repair", "test-line",
  "train-reference", "render",
]);
export type MarketingMediaStep = z.infer<typeof MarketingMediaStep>;

/** A declared step's id inside its piece. */
export const MarketingStepId = z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/);

/** The operator's own release of one more attempt or a cost past the
 * ceiling: signed by an operator, naming the piece and the step. When
 * it says when it was made (`at`) and is withdrawn, the withdrawal is
 * no earlier; a withdrawn release must say when it was made. */
export const MarketingOperatorRelease = z.strictObject({
  release: MarketingId,
  signedBy: MarketingSigner,
  piece: MarketingId,
  step: MarketingStepId,
  at: Timestamp.optional(),
  withdrawnAt: Timestamp.optional(),
}).superRefine((r, ctx) => {
  if (r.signedBy.role !== "operator") {
    ctx.addIssue({ code: "custom", path: ["signedBy", "role"],
      message: "an operator signs it" });
  }
  if (r.withdrawnAt && !r.at) {
    ctx.addIssue({ code: "custom", path: ["at"],
      message: "a withdrawn release says when it was made" });
  } else if (r.withdrawnAt && r.at
    && Date.parse(r.withdrawnAt) < Date.parse(r.at)) {
    ctx.addIssue({ code: "custom", path: ["withdrawnAt"],
      message: "withdrawn after it was made" });
  }
});
export type MarketingOperatorRelease =
  z.infer<typeof MarketingOperatorRelease>;
