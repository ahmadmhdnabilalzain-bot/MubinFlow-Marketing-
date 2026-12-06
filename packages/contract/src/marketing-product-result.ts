// What a platform reported about a post, a campaign or the account.
import { z } from "zod";
import { IsoDate, Timestamp } from "./primitives";
import { MarketingId } from "./marketing-id";
import {
  MarketingClientId,
  MarketingPlatformId,
} from "./marketing-product-ids";

const measure = z.number().min(0).finite();

/** The names a result may measure. Spend is not one: it has its own
 * record. */
export const MarketingResultMeasures = z.strictObject({
  impressions: measure.optional(),
  reach: measure.optional(),
  views: measure.optional(),
  clicks: measure.optional(),
  engagements: measure.optional(),
  followers: measure.optional(),
}).refine((m) => Object.keys(m).length > 0,
  { message: "at least one measure" });

/** What a result is about. */
export const MarketingResultThing = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("post"), id: MarketingId }),
  z.strictObject({ kind: z.literal("campaign"), id: MarketingId }),
  z.strictObject({ kind: z.literal("account") }),
]);

/** Results a platform reported for one thing on one day. Key: the
 * client, platform, thing and day (`marketingPlatformResultKey`); a
 * later read of the same key replaces it. */
export const MarketingPlatformResult = z.strictObject({
  client: MarketingClientId,
  platform: MarketingPlatformId,
  thing: MarketingResultThing,
  day: IsoDate,
  measures: MarketingResultMeasures,
  readAt: Timestamp,
});
export type MarketingPlatformResult = z.infer<typeof MarketingPlatformResult>;

/** The key a result is stored under: platform, thing and day. */
export function marketingPlatformResultKey(r: {
  platform: string; thing: { kind: string; id?: string }; day: string;
}): string {
  return [r.platform, r.thing.kind, r.thing.id ?? "-", r.day].join("/");
}
