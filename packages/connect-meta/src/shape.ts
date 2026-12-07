// The public figures port and its two records, as the Phase 1 brief
// fixes them. Until the product's own is merged this file stands in
// for it; the lead replaces it at the join.
import { z } from "zod";
import {
  marketingData, MarketingPlatformId, Timestamp,
} from "@payroll/contract";
import type { MarketingAnswer } from "@payroll/marketing/marketing";

const NotRead = z.strictObject({
  what: z.string().min(1).max(200), why: z.string().min(1).max(400),
});
const Source = z.enum(
  ["instagram-business-discovery", "youtube-data", "provider"]);
const Count = z.number().int().min(0);

/** What anyone can see of a business's account. A figure the source
 * does not give is absent and named in `notRead`. */
export const MarketingPublicAccount = z.strictObject({
  platform: MarketingPlatformId, handle: z.string().min(1).max(100),
  address: z.httpUrl(), nameData: marketingData(200).optional(),
  followers: Count.optional(), following: Count.optional(),
  postCount: Count.optional(), verified: z.boolean().optional(),
  readAt: Timestamp, source: Source,
  provider: z.string().min(1).max(100).optional(),
  notRead: z.array(NotRead),
});
export type MarketingPublicAccount =
  z.infer<typeof MarketingPublicAccount>;

/** One public post. */
export const MarketingPublicPost = z.strictObject({
  platform: MarketingPlatformId, handle: z.string().min(1).max(100),
  id: z.string().min(1).max(200), address: z.httpUrl(),
  postedAt: Timestamp,
  kind: z.enum(["reel", "video", "short", "image", "carousel", "story",
    "other"]),
  likes: Count.optional(), comments: Count.optional(),
  views: Count.optional(), shares: Count.optional(),
  saves: Count.optional(), seconds: z.number().min(0).optional(),
  captionData: marketingData(2200).optional(),
  mediaAddress: z.httpUrl().optional(),
  readAt: Timestamp, source: Source,
  provider: z.string().min(1).max(100).optional(),
});
export type MarketingPublicPost = z.infer<typeof MarketingPublicPost>;

/** Why the public figures port refused. */
export type MarketingPublicFiguresCode =
  | "invalid-input" | "not-offered" | "not-found" | "rate-limited"
  | "token-lapsed" | "platform-error";

type R<T extends object> =
  Promise<MarketingAnswer<T, MarketingPublicFiguresCode>>;

/** The port: an adapter serves the platforms it can and refuses the
 * rest `not-offered`. */
export interface MarketingPublicFigures {
  account(client: string, i: { platform: string; handle: string }):
  R<{ account: MarketingPublicAccount }>;
  posts(client: string, i: {
    platform: string; handle: string; since: string; max: number;
  }): R<{ posts: MarketingPublicPost[]; complete: boolean }>;
}
