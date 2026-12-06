// The one public-figures port a host gives its tools, built from the
// adapters it has. Instagram: the client's own grant through Meta,
// else the provider when its token is stored, else a refusal that
// names both ways. TikTok and Facebook: the provider. YouTube:
// Google. Any other platform is not offered. An adapter that is not
// given is a way that is not connected.
import type { MarketingPlatform } from "@payroll/contract";
import {
  marketingPublicFirst, marketingRefuse, type MarketingPublicFigures,
} from "../ports";

/** The adapters a host may give; each is optional. */
export type MarketingPublicRoutes = {
  /** Meta's, serving Instagram through the client's own grant. */
  meta?: MarketingPublicFigures;
  /** The data provider's, serving TikTok, Facebook and Instagram. */
  provider?: MarketingPublicFigures;
  /** Google's, serving YouTube. */
  google?: MarketingPublicFigures;
};

const NO_TOKEN = "store the data provider's token";

/** What a platform needs when no adapter answered for it. */
const NEEDS: Partial<Record<MarketingPlatform, string>> = {
  instagram: "Instagram figures need either the client's own Meta link "
    + `or the data provider (${NO_TOKEN}); neither is connected`,
  tiktok: `TikTok figures come from the data provider: ${NO_TOKEN}`,
  facebook: `Facebook figures come from the data provider: ${NO_TOKEN}`,
  youtube: "YouTube figures come from Google: store Google's key for "
    + "YouTube",
};

/** Builds the port; see the top of this file for the routes. */
export function marketingPublicRoute(a: MarketingPublicRoutes):
MarketingPublicFigures {
  const chain = (p: MarketingPlatform) => (p === "instagram"
    ? [a.meta, a.provider] : p === "youtube" ? [a.google]
      : p === "tiktok" || p === "facebook" ? [a.provider] : [])
    .filter((x): x is MarketingPublicFigures => x !== undefined);
  const none = (p: MarketingPlatform) => {
    const needs = NEEDS[p];
    return needs === undefined
      ? marketingRefuse("not-offered", `no source serves ${p}`)
      : marketingRefuse("not-connected", needs);
  };
  const lost = (r: { ok: boolean; code?: string }) =>
    !r.ok && (r.code === "not-offered" || r.code === "not-connected");
  return {
    account: async (c, w) => {
      const r = await marketingPublicFirst(chain(w.platform))
        .account(c, w);
      return lost(r as never) ? none(w.platform) : r;
    },
    posts: async (c, q) => {
      const r = await marketingPublicFirst(chain(q.platform))
        .posts(c, q);
      return lost(r as never) ? none(q.platform) : r;
    },
  };
}
