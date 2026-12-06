// The public figures port and its two records, declared as the brief
// fixes them. The lead replaces this file with the product's own at
// the join. A figure the source does not give is absent and named in
// `notRead`; it is never 0 and never estimated.
import type { MarketingPlatform } from "@payroll/contract";
import type { MarketingAnswer } from "@payroll/marketing/marketing";

export type PublicSourceKind =
  | "instagram-business-discovery" | "youtube-data" | "provider";

export type NotRead = { what: string; why: string };

export type MarketingPublicAccount = {
  platform: MarketingPlatform;
  handle: string;
  address: string;
  nameData?: string;
  followers?: number;
  following?: number;
  postCount?: number;
  verified?: boolean;
  readAt: string;
  source: PublicSourceKind;
  /** The provider's name, beside the source. */
  providerName: string;
  notRead: NotRead[];
};

export type PublicPostKind = "reel" | "video" | "short" | "image"
  | "carousel" | "story" | "other";

export type MarketingPublicPost = {
  platform: MarketingPlatform;
  handle: string;
  id: string;
  address: string;
  postedAt: string;
  kind: PublicPostKind;
  likes?: number;
  comments?: number;
  views?: number;
  shares?: number;
  saves?: number;
  seconds?: number;
  captionData?: string;
  mediaAddress?: string;
  readAt: string;
  source: PublicSourceKind;
  providerName: string;
};

export type PublicCode =
  | "invalid-input" | "not-offered" | "not-connected" | "not-found"
  | "rate-limited" | "platform-error";

type R<T extends object> = Promise<MarketingAnswer<T, PublicCode>>;

/** The port: an adapter serves the platforms it can and refuses the
 * rest `not-offered`. */
export interface MarketingPublicFigures {
  account(client: string, q: { platform: MarketingPlatform;
    handle: string }): R<{ account: MarketingPublicAccount }>;
  posts(client: string, q: { platform: MarketingPlatform;
    handle: string; since: string; max: number }):
  R<{ posts: MarketingPublicPost[]; complete: boolean }>;
}
