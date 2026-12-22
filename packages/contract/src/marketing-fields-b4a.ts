// Field kinds shared by the creative production artifacts (unit b4a).
import { z } from "zod";
import { boundedText } from "./marketing-bounds";

/** The kind of a creative asset, as the creative id naming rule has it. */
export const MarketingAssetType = z.enum(["img", "vid", "car", "doc"]);
export type MarketingAssetType = z.infer<typeof MarketingAssetType>;

/** The frame ratio of an asset. */
export const MarketingRatio = z.enum(["1x1", "4x5", "9x16", "16x9"]);
export type MarketingRatio = z.infer<typeof MarketingRatio>;

/** A creative review criterion, in the critique order of the pack. */
export const MarketingCriterion = z.enum([
  "brief-fit", "hierarchy", "legibility", "craft", "voice",
  "distinctiveness", "risk",
]);
export type MarketingCriterion = z.infer<typeof MarketingCriterion>;

/** A creative asset id, such as c0207. */
export const MarketingAssetId = boundedText(1, 40, "id");
