// Field kinds shared by the artifacts of unit b4b.
import { z } from "zod";
import { text } from "./primitives";

/** A social platform the content calendar and the briefs plan for. */
export const MarketingPlatform = z.enum([
  "instagram", "tiktok", "facebook", "linkedin", "x", "youtube",
  "snapchat", "threads", "pinterest", "whatsapp-channel",
  "google-business-profile",
]);
export type MarketingPlatform = z.infer<typeof MarketingPlatform>;

/** A post id: client code, month, running number (`rim_202702_001`). */
export const MarketingPostId = z.string().regex(/^[a-z0-9]{2,8}_\d{6}_\d{3}$/);

/** The language of a piece: Arabic, English or both. */
export const MarketingLanguageChoice = z.enum(["ar", "en", "both"]);

/** The UTM values a link carries, from the measurement pack. */
export const MarketingUtm = z.strictObject({
  source: text(1, 60),
  medium: text(1, 60),
  campaign: text(1, 120),
  content: text(1, 60).optional(),
});
