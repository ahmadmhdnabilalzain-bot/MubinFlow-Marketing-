// Two facts about every platform that a caller had to supply: what
// kind of platform it is, and which paid service and posts an
// advertising platform serves.
import type { MarketingServiceId } from "./marketing-product";
import type {
  MarketingAdPlatformId,
  MarketingPlatformId,
} from "./marketing-product-ids";

/** What a platform is: a place content is posted, a place adverts run,
 * or a place that measures. */
export type MarketingPlatformKind = "publishing" | "advertising"
  | "measurement";

/** The kind of each platform id, once each. */
export const MARKETING_PLATFORM_KIND = {
  instagram: "publishing",
  facebook: "publishing",
  tiktok: "publishing",
  x: "publishing",
  youtube: "publishing",
  linkedin: "publishing",
  snapchat: "publishing",
  "google-business-profile": "publishing",
  threads: "publishing",
  pinterest: "publishing",
  "meta-ads": "advertising",
  "tiktok-ads": "advertising",
  "google-ads": "advertising",
  "linkedin-ads": "advertising",
  "snapchat-ads": "advertising",
  "x-ads": "advertising",
  "pinterest-ads": "advertising",
  "google-analytics": "measurement",
  "search-console": "measurement",
  "tag-manager": "measurement",
} as const satisfies Record<MarketingPlatformId, MarketingPlatformKind>;

type Publishing = {
  [K in MarketingPlatformId]: (typeof MARKETING_PLATFORM_KIND)[K] extends
    "publishing" ? K : never }[MarketingPlatformId];

/** For each advertising platform: the paid service it serves, and the
 * publishing platforms whose posts it can boost (none where it has no
 * such product). */
export const MARKETING_AD_SERVES = {
  "meta-ads": { service: "paid-social", boosts: ["instagram", "facebook"] },
  "tiktok-ads": { service: "paid-social", boosts: ["tiktok"] },
  "google-ads": { service: "paid-search", boosts: ["youtube"] },
  "linkedin-ads": { service: "paid-social", boosts: ["linkedin"] },
  "snapchat-ads": { service: "paid-social", boosts: ["snapchat"] },
  "x-ads": { service: "paid-social", boosts: ["x"] },
  "pinterest-ads": { service: "paid-social", boosts: ["pinterest"] },
} as const satisfies Record<MarketingAdPlatformId, {
  service: MarketingServiceId; boosts: readonly Publishing[];
}>;
