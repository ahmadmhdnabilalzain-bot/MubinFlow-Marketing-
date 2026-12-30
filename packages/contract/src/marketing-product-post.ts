// A post: what is to go public, where, when, and where it stands.
import { z } from "zod";
import { MARKETING_RUNAWAY_CHARS, Timestamp }
  from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingJobNumber } from "./marketing-product-job";
import { MarketingRef, marketingProse } from "./marketing-fields";
import {
  MarketingClientId, MarketingContentKind, MarketingFileRef,
  MarketingPlatformId, MarketingHolds,
} from "./marketing-product-ids";
import { boundedData } from "./marketing-product-ids";
import { MarketingLanguageChoice } from "./marketing-order-languages";

/** Where a post stands. */
export const MarketingPostState = z.enum([
  "draft", "ready", "changes-requested", "scheduled", "publishing",
  "public", "failed", "removed",
]);
export type MarketingPostState = z.infer<typeof MarketingPostState>;

const SECRETISH = /token|key|secret|password|authorization/i;
const Scalar = z.union([z.string().max(MARKETING_RUNAWAY_CHARS), z.number(),
  z.boolean()]);
const OtherKey = z.string().regex(/^[a-z][A-Za-z0-9_]{0,39}$/)
  .refine((k) => !SECRETISH.test(k),
    { message: "a field name that could hold a secret" });

/** Platform fields: scalars only, at most 20, safe names. */
const PlatformFields = z.strictObject({
  privacy: z.enum(["public", "followers", "private"]).optional(),
  generatedContentLabel: z.boolean().optional(),
  other: z.record(OtherKey, Scalar).refine(
    (o) => Object.keys(o).length <= 20,
    { message: "at most 20 fields" }).optional(),
});

/** One post for one platform. */
export const MarketingPost = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  platform: MarketingPlatformId,
  kind: MarketingContentKind,
  builtFrom: z.array(MarketingRef).min(1),
  /** The job it was made in: two jobs can hold the same versions. */
  jobNumber: MarketingJobNumber.optional(),
  media: z.array(MarketingFileRef),
  words: marketingProse(5000).optional(),
  /** The language, where the words' script cannot tell it (5bf). */
  language: MarketingLanguageChoice.optional(),
  dueAt: Timestamp,
  /** Its planned time passed: shown with no date and never sent until
   * one is stored. `dueAt` is still the planned one. */
  undated: z.literal(true).optional(),
  /** A person gave its date: a remake keeps it. */
  dated: z.literal(true).optional(),
  state: MarketingPostState,
  platformPostId: boundedData(200, "id").optional(),
  /** When it went public, set at publish: figures are read from it. */
  publishedAt: Timestamp.optional(),
  platformFields: PlatformFields,
  /** The frame-rate class of its film (rule 5ai); a film without one
   * is refused at delivery. */
  rateClass: z.enum(["animation", "cinematic", "film"]).optional(),
  /** Each film's named stills, by its file, for the posting check. */
  holds: z.record(MarketingFileRef, MarketingHolds).optional(),
}).superRefine((p, ctx) => {
  if (p.state === "public" && !p.platformPostId) {
    ctx.addIssue({ code: "custom", path: ["platformPostId"],
      message: "a public post holds the platform's id for it" });
  }
  if (p.state !== "public" && p.state !== "removed" && p.platformPostId) {
    ctx.addIssue({ code: "custom", path: ["platformPostId"],
      message: "only a public or removed post holds the platform's id" });
  }
  if (p.publishedAt !== undefined && p.state !== "public"
    && p.state !== "removed") {
    ctx.addIssue({ code: "custom", path: ["publishedAt"],
      message: "only a public or removed post has a published time" });
  }
  if (p.words === undefined && p.media.length === 0) {
    ctx.addIssue({ code: "custom", path: ["words"],
      message: "a post holds words or media" });
  }
});
export type MarketingPost = z.infer<typeof MarketingPost>;
