// Rights and permit records: one record per creator permit, stock,
// music or font licence, or AI tool's terms. Facts behind the kinds:
// skills/compliance/advertiser-and-creator-permits.md (UAE advertiser
// permit, NMA, read 2026-12-11) and skills/gcc-markets/
// saudi-creator-licence.md (Mawthooq, GAMR, read 2026-12-10).
import { z } from "zod";
import { IsoDate } from "./primitives";
import { MarketingPlatformId } from "./marketing-product-ids";

/** What a record is a record of. */
export const RightsKind = z.enum([
  "creator-permit", "stock-licence", "music-licence", "font-licence",
  "ai-tool-terms",
]);
export type RightsKind = z.infer<typeof RightsKind>;

/** The permit scheme of a creator permit. */
export const RightsScheme = z.enum([
  "uae-advertiser-permit", "saudi-mawthooq",
]);
export type RightsScheme = z.infer<typeof RightsScheme>;

/** Where a post is shown: an upper-case two-letter country code, or
 * "worldwide" where the licence says so. */
export const RightsTerritory = z.union([
  z.literal("worldwide"), z.string().regex(/^[A-Z]{2}$/),
]);
export type RightsTerritory = z.infer<typeof RightsTerritory>;

/** How the asset is used. */
export const RightsMedium = z.enum([
  "organic", "paid", "video", "print", "web", "out-of-home",
]);
export type RightsMedium = z.infer<typeof RightsMedium>;

/** What a record allows; "all" for platforms and media is a grant of
 * every one. */
export const RightsScope = z.object({
  platforms: z.union([z.literal("all"), z.array(MarketingPlatformId)
    .min(1)]),
  territories: z.array(RightsTerritory).min(1),
  media: z.union([z.literal("all"), z.array(RightsMedium).min(1)]),
});
export type RightsScope = z.infer<typeof RightsScope>;

/** One record. `subjectId` is the asset or creator it covers;
 * `end` is null only for a licence that does not end. */
export const RightsRecord = z.object({
  id: z.string().min(1),
  kind: RightsKind,
  scheme: RightsScheme.optional(),
  subjectId: z.string().min(1),
  holder: z.string().min(1),
  scope: RightsScope,
  start: IsoDate,
  end: IsoDate.nullable(),
  proofRef: z.string().trim().min(1),
}).superRefine((r, ctx) => {
  const bad = (path: string, message: string) =>
    ctx.addIssue({ code: "custom", path: [path], message });
  if (r.end !== null && r.end < r.start) bad("end", "ends before it starts");
  if (r.kind === "creator-permit" && !r.scheme) {
    bad("scheme", "a creator permit names its scheme");
  }
  if (r.kind === "creator-permit" && r.end === null) {
    bad("end", "a creator permit has an end date");
  }
  if (r.kind !== "creator-permit" && r.scheme) {
    bad("scheme", "only a creator permit has a scheme");
  }
});
export type RightsRecord = z.infer<typeof RightsRecord>;
