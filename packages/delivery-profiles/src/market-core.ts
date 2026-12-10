// More delivery profiles: the shape, the pages read, the helpers.
// Read 2026-12-10: the pages named in market-sources.ts. Where a page
// could not be read the row says "confirm with the platform".
import { z } from "zod";
import { encodeFor } from "./build";
import { SOURCES } from "./sources";
import { DeliveryProfile, type Fact, type Source } from "./types";

/** Platforms of this file set; the contract's list is not widened. */
export const ExtraPlatform = z.enum([
  "google-display", "amazon", "noon", "microsoft-ads", "apple-ads",
  "spotify", "uae-broadcast", "email",
]);
export type ExtraPlatform = z.infer<typeof ExtraPlatform>;

/** A profile of the same shape, with audio as a kind and a platform
 * of this set. */
const Side = z.strictObject({
  min: z.number().int().optional(), max: z.number().int().optional(),
  deliver: z.number().int().optional(),
});
export const ExtraProfile = DeliveryProfile.extend({
  platform: ExtraPlatform,
  kind: z.enum(["image", "video", "document", "audio"]),
  /** A rule on the longer side of a picture, in pixels. */
  longestSide: Side.optional(),
  /** A rule on the width alone (email). */
  widthPx: Side.optional(),
  /** The only sizes accepted, when the platform lists them. */
  acceptedSizes: z.array(z.strictObject({
    w: z.number().int(), h: z.number().int() })).optional(),
  /** The picture's edge must be pure white (RGB 255, 255, 255). */
  whiteEdge: z.boolean().optional(),
});
export type ExtraProfile = z.infer<typeof ExtraProfile>;

const DAY = "2026-12-10";
const row = (title: string, url: string, by: Source["by"] = "platform")
: Source => ({ title, url, readOn: DAY, by });

/** Every page read by this file set, by short name. */
export const EXTRA_SOURCES: Record<string, Source> = {
  "g-display": row("Uploaded display ads specifications",
    "https://support.google.com/google-ads/answer/1722096"),
  "ms-image": row("Image data object, Microsoft Advertising API",
    "https://learn.microsoft.com/en-us/advertising/"
    + "campaign-management-service/image?view=bingads-13"),
  "apple-shots": row("Screenshot specifications, App Store Connect",
    "https://developer.apple.com/help/app-store-connect/reference/"
    + "app-information/screenshot-specifications/"),
  "apple-preview": row("App preview specifications, App Store Connect",
    "https://developer.apple.com/help/app-store-connect/reference/"
    + "app-information/app-preview-specifications/"),
  "amazon-img": row("Product image guide, Amazon Seller Central",
    "https://sellercentral.amazon.com/gp/help/external/G1881"),
  "spotify-audio": row("Audio ad specs and requirements, Spotify Ads",
    "https://ads.spotify.com/en-US/ad-specs/audio-ad-specs/"),
  "gmail-clip": row("Gmail clips emails over 102 KB (not Google's page)",
    "https://www.htmlemailcheck.com/knowledge-base/"
    + "gmail-clips-emails-exceeding-file-size-102kb/", "third-party"),
};

/** The pages of the first set and of this one. */
export const ALL_SOURCES: Record<string, Source> =
  { ...SOURCES, ...EXTRA_SOURCES };

/** What no page read could give. Each says what to do. */
export const EXTRA_NOT_FOUND: readonly { where: string; what: string }[] = [
  { where: "noon", what: "noon's own image rules were not found on a "
    + "page that could be read (the seller site gave a guide to "
    + "download only); no profile: confirm with the platform." },
  { where: "uae-broadcast", what: "No broadcaster's or regulator's "
    + "delivery page was read; the row holds the EBU R 128 figures "
    + "(third-party) and the common HD shape as the product's choice: "
    + "confirm with the platform (the channel's traffic desk)." },
  { where: "apple-ads", what: "Apple Ads' own page on which assets "
    + "its ads take was not read; the App Store Connect pages were. "
    + "Confirm with the platform." },
  { where: "microsoft-ads", what: "The multimedia and audience ad "
    + "size pages could not be read; the API image page was. "
    + "Confirm with the platform." },
  { where: "google-display", what: "HTML5 bundle limits (eligibility "
    + "rules were read, size limits not); responsive display image "
    + "sizes. Confirm with the platform." },
  { where: "audio", what: "Anghami and UAE radio networks publish no "
    + "spec page that was found. Confirm with the platform." },
  { where: "email", what: "Gmail, Outlook and Apple Mail publish no "
    + "page on message size or image rules that was read; figures "
    + "are third-party or the product's choice. Confirm with the "
    + "platform." },
];

/** A profile row, with encoder settings where it is a picture or a
 * film. Audio gets its own settings in audio-data.ts. */
export function xrow(p: Omit<ExtraProfile, "keep" | "facts"> & {
  keep?: ExtraProfile["keep"]; facts: Record<string, Fact>;
}): ExtraProfile {
  const base = { keep: [], ...p } as ExtraProfile;
  if (base.kind === "audio" || base.kind === "document") return base;
  const encode = encodeFor(base as unknown as DeliveryProfile);
  return encode ? { ...base, encode } : base;
}
