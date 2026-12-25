// The one public-figures port a host gives its tools, built from the
// adapters it has. Instagram: the client's own grant through Meta,
// else the provider when its token is stored, else a refusal that
// names both ways. TikTok, Facebook, LinkedIn companies, X and
// Snapchat: the provider. YouTube: Google, else the provider where
// Google is not connected. Any other platform is not offered. An
// adapter that is not given is a way that is not connected.
import type { MarketingPlatform } from "@payroll/contract";
import {
  marketingPublicFirst, marketingPublicMarkOff, marketingRefuse,
  type MarketingAnswer,
  type MarketingPublicCode, type MarketingPublicFigures,
} from "../ports";

/** The adapters a host may give; each is optional. */
export type MarketingPublicRoutes = {
  /** Meta's, serving Instagram through the client's own grant. */
  meta?: MarketingPublicFigures;
  /** The data provider's, serving the social platforms above. */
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
    + `YouTube, or the data provider (${NO_TOKEN})`,
  linkedin: `LinkedIn figures come from the data provider: ${NO_TOKEN}`,
  x: `X figures come from the data provider: ${NO_TOKEN}`,
  snapchat: `Snapchat figures come from the data provider: ${NO_TOKEN}`,
};
/** Platforms the provider alone serves. */
const PROVIDED = new Set(["tiktok", "facebook", "linkedin", "x",
  "snapchat"]);

/** How Meta's adapter begins a refusal when the client's own grant has
 * lapsed: the route goes on to the provider and says so. */
export const MARKETING_PUBLIC_LAPSED = "the client's own Meta link has "
  + "lapsed: it must be linked again";

/** Builds the port; see the top of this file for the routes. */
export function marketingPublicRoute(a: MarketingPublicRoutes):
MarketingPublicFigures {
  const none = (p: MarketingPlatform) => {
    const needs = NEEDS[p];
    return needs === undefined
      ? marketingRefuse("not-offered", `no source serves ${p}`)
      : marketingRefuse("not-connected", needs);
  };
  /** Meta's adapter, remembering a lapse so the answer can say it. */
  const metaNoting = (note: (m: string) => void) => {
    const watch = async <T extends { ok: boolean; code?: string;
      message?: string }>(r: Promise<T>) => {
      const x = await r;
      if (!x.ok && x.code === "not-offered"
        && x.message?.startsWith(MARKETING_PUBLIC_LAPSED)) note(x.message);
      return x;
    };
    const m = a.meta!;
    return { can: (c, p) => m.can(c, p),
      account: (c, w) => watch(m.account(c, w)),
      posts: (c, q) => watch(m.posts(c, q)) } as MarketingPublicFigures;
  };
  const chain = (p: MarketingPlatform, note: (m: string) => void) => (
    p === "instagram" ? [a.meta ? metaNoting(note) : undefined, a.provider]
      : p === "youtube" ? [a.google, a.provider]
        : PROVIDED.has(p) ? [a.provider] : [])
    .filter((x): x is MarketingPublicFigures => x !== undefined);
  // Where an adapter answered for the platform, its own words stand
  // (they name the secret or the page); Instagram, whose two ways
  // both refused, and a platform no adapter was given for, are named.
  // A lapsed Meta link falls through to the provider, for public
  // figures only, and the answer says the client's link has lapsed.
  async function through<T extends object>(p: MarketingPlatform,
    ask: (port: MarketingPublicFigures) =>
    Promise<MarketingAnswer<T, MarketingPublicCode>>) {
    let lapse = "";
    const list = chain(p, (m) => { lapse = m; });
    const r = await ask(marketingPublicFirst(list));
    const lost = !r.ok && (r.code === "not-offered"
      || r.code === "not-connected");
    if (lost && (p === "instagram" || list.length === 0)) {
      return lapse ? marketingRefuse("not-connected", `${lapse}; `
        + `${NEEDS.instagram}`) : none(p);
    }
    return lapse ? said(r, lapse) : r;
  }
  const port: MarketingPublicFigures = {
    can: async (c, p) => (await Promise.all(chain(p, () => undefined)
      .map((x) => x.can(c, p)))).some(Boolean),
    account: (c, w) => through(w.platform, (x) => x.account(c, w)),
    posts: (c, q) => through(q.platform, (x) => x.posts(c, q)),
  };
  return !a.meta && !a.provider && !a.google
    ? marketingPublicMarkOff(port) : port;
}

const ROW = { what: "the client's own Meta link" };

/** The answer, with a row that says the client's own link has lapsed. */
function said<T extends object>(r: MarketingAnswer<T, MarketingPublicCode>,
  lapse: string): MarketingAnswer<T, MarketingPublicCode> {
  if (!r.ok) return marketingRefuse(r.code, `${lapse}; ${r.message}`);
  const row = { ...ROW, why: lapse.slice(0, 300) };
  const x = r as unknown as { account?: { notRead: object[] };
    notRead?: object[] };
  if (x.account) return { ...r, account: { ...x.account,
    notRead: [...x.account.notRead, row] } } as typeof r;
  return { ...r, notRead: [...(x.notRead ?? []), row] } as typeof r;
}
