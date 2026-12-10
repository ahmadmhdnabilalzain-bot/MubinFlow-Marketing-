// A copy limit: how much text a platform field takes, as data, with
// where each figure was read. Limits for words, not for files.
import { z } from "zod";
import { Fact, ProfilePlatform } from "./types";

const int = z.number().int().min(0);

/** The part of a post or ad the text goes in. */
export const CopyField = z.enum([
  "primary-text", "headline", "description", "caption", "bio",
  "comment", "title", "post", "path",
]);
export type CopyField = z.infer<typeof CopyField>;

/** How a platform counts. `codepoints`: one for each Unicode code
 * point (marks and joiners count). `double-width`: wide East Asian
 * characters count two. `tiktok-ad`: wide characters and emoji count
 * two, spaces at the ends none. `x-weighted`: X's weights, with a
 * link counting 23. */
export const Counting = z.enum(
  ["codepoints", "double-width", "tiktok-ad", "x-weighted"]);
export type Counting = z.infer<typeof Counting>;

export const CopyLimit = z.strictObject({
  id: z.string().regex(/^[a-z0-9.-]+$/),
  platform: ProfilePlatform,
  placement: z.string().min(1),
  field: CopyField,
  paid: z.boolean(),
  counting: Counting,
  /** The most the platform takes: it refuses or cuts the rest. */
  max: int.optional(),
  /** The most the platform advises, to avoid a cut on show. */
  recommendedMax: int.optional(),
  /** Where the feed shows "more" and hides the rest. */
  showMoreAt: int.optional(),
  hashtagsMax: int.optional(),
  mentionsMax: int.optional(),
  /** The platform cuts by width on screen, not by count: Arabic
   * letters are not all one width, so a margin is kept. */
  cutsByWidth: z.boolean().optional(),
  notes: z.array(z.string()).optional(),
  facts: z.record(z.string(), Fact),
});
export type CopyLimit = z.infer<typeof CopyLimit>;

/** What a check finds, with its place in the text (UTF-16 offsets,
 * as a JavaScript string counts them). */
export type CopyRule =
  | "over-max" | "over-recommended" | "cut-by-more"
  | "too-many-hashtags" | "too-many-mentions" | "arabic-width-margin"
  | "empty";

export type CopyFinding = {
  rule: CopyRule;
  /** `fault` is a published figure broken; `advice` is not. */
  level: "fault" | "advice";
  message: string;
  start: number;
  end: number;
  excerpt: string;
  count?: number;
  limit?: number;
};
