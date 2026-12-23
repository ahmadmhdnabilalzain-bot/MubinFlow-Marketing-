// The record of one asset of a site (rival rows WU-6): where it came
// from, so a delivery can state its licence line from the record and
// never from anyone's free text. Written when the asset is made, when
// a client's own file is placed, or when one of our own fonts is used.
// Written once. Key: the job and the path in the site.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";
import { MARKETING_PATH_CHARS, boundedText } from "./marketing-bounds";

export const MarketingAssetOrigin = z.enum(["made", "client-supplied",
  "our-font", "derived", "code-made",
  "agency-capture"]);
export type MarketingAssetOrigin = z.infer<typeof MarketingAssetOrigin>;

export const MarketingAssetRecord = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  /** The asset's path in the site, e.g. assets/hero.png. */
  path: boundedText(1, MARKETING_PATH_CHARS, "path"),
  origin: MarketingAssetOrigin,
  /** made: the model that rendered it and the route it went through
   * (the generation loop's record names both). */
  model: text(1, 120).optional(),
  route: text(1, 60).optional(),
  /** made: the id of the loop record that made it. */
  loop: text(1, 200).optional(),
  /** client-supplied: the upload (a kept file of this client) and who
   * placed it. */
  upload: text(1, 300).optional(),
  by: text(1, 120).optional(),
  /** The hash of the asset's bytes; a changed asset is refused. */
  sha256: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  /** derived: the asset it was made from (its path in this job), that
   * asset's hash, and the step of ours that made it. */
  parent: text(1, 300).optional(),
  parentSha256: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  step: text(1, 60).optional(),
  /** agency-capture: what was captured, when, and the ledger or client
   * line that allowed it. */
  source: text(1, 200).optional(),
  capturedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  allowedBy: text(1, 200).optional(),
  /** our-font: the font's id, the stem of its licence file. */
  font: text(1, 120).optional(),
  at: Timestamp,
}).superRefine((r, ctx) => {
  const need = (k: keyof typeof r, why: string) => {
    if (r[k] === undefined) ctx.addIssue({ code: "custom", path: [k],
      message: why });
  };
  if (r.origin === "made") {
    need("model", "a made asset names its model");
    need("route", "a made asset names its route");
    need("loop", "a made asset names its loop record");
  }
  if (r.origin === "client-supplied") {
    need("upload", "a client's file names its upload");
    need("by", "a client's file says who placed it");
  }
  if (r.origin === "our-font") need("font", "a font names its id");
  if (r.origin === "agency-capture") {
    need("sha256", "a capture names its own hash");
    need("source", "a capture names what was captured");
    need("capturedOn", "a capture names its date");
    need("allowedBy", "a capture names who allowed it");
  }
  if (r.origin === "code-made") {
    need("sha256", "a drawn file names its own hash");
    need("step", "a drawn file names the step that drew it");
  }
  if (r.origin === "derived") {
    need("sha256", "a derived file names its own hash");
    need("parent", "a derived file names its parent");
    need("parentSha256", "a derived file names its parent's hash");
    need("step", "a derived file names the step that made it");
  }
});
export type MarketingAssetRecord = z.infer<typeof MarketingAssetRecord>;
/** A record is of these bytes: a rebuild that changes a file of the
 * same name records the new ones beside the old, each written once. */
export const marketingAssetKey = (r: { jobNumber: string; path: string;
  sha256?: string | undefined }) => `${r.jobNumber}/${r.path}${r.sha256
  ? `@${r.sha256.slice(0, 16)}` : ""}`;
