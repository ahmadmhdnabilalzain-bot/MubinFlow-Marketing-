// The Google display profiles: the shape, the page read, the helpers.
// Where a page could not be read the row says so.
import { z } from "zod";
import { encodeFor } from "./build";
import { SOURCES } from "./sources";
import { DeliveryProfile, type Fact, type Source } from "./types";

/** The platform of this file set; the contract's list is not widened. */
export const ExtraPlatform = z.enum(["google-display"]);
export type ExtraPlatform = z.infer<typeof ExtraPlatform>;

/** A profile of the same shape, on a platform of this set. */
export const ExtraProfile = DeliveryProfile.extend({
  platform: ExtraPlatform,
});
export type ExtraProfile = z.infer<typeof ExtraProfile>;

/** Every page read by this file set, by short name. */
export const EXTRA_SOURCES: Record<string, Source> = {
  "g-display": { title: "Uploaded display ads specifications",
    url: "https://support.google.com/google-ads/answer/1722096",
    readOn: "2026-12-10", by: "platform" },
};

/** The pages of the first set and of this one. */
export const ALL_SOURCES: Record<string, Source> =
  { ...SOURCES, ...EXTRA_SOURCES };

/** What no page read could give. Each says what to do. */
export const EXTRA_NOT_FOUND: readonly { where: string; what: string }[] = [
  { where: "google-display", what: "HTML5 bundle limits (eligibility "
    + "rules were read, size limits not); responsive display image "
    + "sizes. Confirm with the platform." },
];

/** A profile row, with encoder settings. */
export function xrow(p: Omit<ExtraProfile, "keep" | "facts"> & {
  keep?: ExtraProfile["keep"]; facts: Record<string, Fact>;
}): ExtraProfile {
  const base = { keep: [], ...p } as ExtraProfile;
  const encode = encodeFor(base as unknown as DeliveryProfile);
  return encode ? { ...base, encode } : base;
}
