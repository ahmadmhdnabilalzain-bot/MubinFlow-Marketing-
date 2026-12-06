// The public figures port and its two records, exactly as the phase-1
// brief fixes them. Until the product's own declaration is merged this
// file stands in for it; the lead replaces it at the join. Every field
// is data: a figure the source does not give is absent and named in
// `notRead`, never 0 and never estimated.
import type { MarketingPlatform } from "@payroll/contract";

export type PublicSource = {
  kind: "instagram-business-discovery" | "youtube-data" | "provider";
  /** The provider's name and the actor's, beside `provider`. */
  provider?: string; actor?: string;
};
export type NotRead = { what: string; why: string };

export type MarketingPublicAccount = {
  platform: MarketingPlatform; handle: string; address: string;
  nameData?: string; followers?: number; following?: number;
  postCount?: number; verified?: boolean; readAt: string;
  source: PublicSource; notRead: NotRead[];
};

export type PostKind = "reel" | "video" | "short" | "image" | "carousel"
  | "story" | "other";

export type MarketingPublicPost = {
  platform: MarketingPlatform; handle: string; id: string;
  address: string; postedAt: string; kind: PostKind;
  likes?: number; comments?: number; views?: number; shares?: number;
  saves?: number; seconds?: number; captionData?: string;
  mediaAddress?: string; readAt: string; source: PublicSource;
};

/** The port's closed list of refusals. */
export type PublicCode = "not-connected" | "not-offered"
  | "invalid-input" | "not-found" | "rate-limited" | "over-bound"
  | "price-stale" | "refused";

export type PublicRefusal = { ok: false; code: PublicCode;
  message: string; retryAfterSeconds?: number };
export type PublicAnswer<T extends object> =
  ({ ok: true } & T) | PublicRefusal;

export type AccountQuery = { platform: MarketingPlatform; handle: string };
export type PostsQuery = AccountQuery & { since: string; max: number };

/** What a provider's money cost is bounded by, in micro-dollars. */
export type Spend = { boundMicros: number; basis: "price table" };

/** The port: an adapter serves the platforms it can and refuses the
 * rest `not-offered`. */
export interface MarketingPublicFigures {
  account(client: string, q: AccountQuery):
  Promise<PublicAnswer<{ account: MarketingPublicAccount;
    spend?: Spend; sentMore?: number }>>;
  posts(client: string, q: PostsQuery):
  Promise<PublicAnswer<{ posts: MarketingPublicPost[];
    complete: boolean; spend?: Spend; sentMore?: number }>>;
}
