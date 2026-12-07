// The eleventh tool: `public_read`, one public business account's
// figures, or the engine's measures over what was stored of it. Who
// may call it, and the shape of the question, are data here.
import { z } from "zod";
import { IsoDate } from "./primitives";
import { MarketingPlatform } from "./marketing-fields-b4b";
import { MARKETING_PUBLIC_LIMITS, MarketingPublicHandle }
  from "./marketing-public-figures";
import { MarketingClientId } from "./marketing-product-ids";

/** The roles that may call `public_read`. */
export const MARKETING_PUBLIC_READERS = ["marketing-strategist",
  "marketing-analyst", "social-media-manager", "ppc-specialist"] as const;

const handle = z.string().trim().toLowerCase()
  .transform((h) => h.replace(/^@/, "")).pipe(MarketingPublicHandle);

/** `public_read`: an account, its recent posts, or the measures. */
export const MarketingPublicReadInput = z.strictObject({
  client: MarketingClientId,
  platform: MarketingPlatform,
  handle,
  what: z.enum(["account", "posts", "measures"]),
  since: IsoDate.optional(),
  until: IsoDate.optional(),
  max: z.number().int().min(1)
    .max(MARKETING_PUBLIC_LIMITS.maxPostsPerCall).optional(),
}).superRefine((v, ctx) => {
  const bad = (path: string, message: string) =>
    ctx.addIssue({ code: "custom", path: [path], message });
  if (v.what === "account") {
    for (const k of ["since", "until", "max"] as const) {
      if (v[k] !== undefined) bad(k, `${k} is for posts and measures`);
    }
  }
  if (v.what === "posts") {
    if (v.since === undefined) bad("since", "posts need a start date");
    if (v.max === undefined) bad("max", "posts need a most");
    if (v.until !== undefined) bad("until", "until is for measures");
  }
  if (v.what === "measures") {
    if (v.since === undefined) bad("since", "measures need a start date");
    if (v.max !== undefined) bad("max", "max is for posts");
  }
  if (v.since !== undefined && v.until !== undefined
    && v.since > v.until) bad("until", "the end is before the start");
});
export type MarketingPublicReadInput =
  z.infer<typeof MarketingPublicReadInput>;
