// Public figures, the forms a test and a host without a source use:
// "off" refuses `not-connected`; the scripted form serves made-up
// accounts and posts, stamped with the clock's time, and keeps a count
// of its calls. No network, no key.
import type {
  MarketingNotRead, MarketingPublicAccount, MarketingPublicPost,
} from "@payroll/contract";
import {
  marketingOk, marketingPublicMarkOff, marketingRefuse,
  type MarketingClock,
  type MarketingPublicFigures,
} from "../ports";

/** A public-figures port that refuses every call. */
export function marketingPublicOff(): MarketingPublicFigures {
  const no = () => marketingRefuse("not-connected",
    "no public-figures source is connected in this version");
  return marketingPublicMarkOff({ can: async () => false,
    account: async () => no(),
    posts: async () => no() });
}

type Stamped<T> = Omit<T, "readAt" | "source">;

/** One made-up account and what it shows. */
export type MarketingScriptedPublic = {
  account: Stamped<MarketingPublicAccount>;
  posts: Stamped<MarketingPublicPost>[];
  /** What the made-up source withholds from every post. */
  postsNotRead?: MarketingNotRead[];
  /** A post list the source cuts to this many, whatever was asked. */
  cutAt?: number;
};

/** What a test may see of the scripted form. */
export type MarketingPublicHands = {
  calls: { account: number; posts: number };
};

/** A scripted source for the platforms its accounts are on. */
export function marketingScriptedPublic(clock: MarketingClock,
  script: readonly MarketingScriptedPublic[]):
  { port: MarketingPublicFigures; test: MarketingPublicHands } {
  const calls = { account: 0, posts: 0 };
  const served = new Set(script.map((s) => s.account.platform));
  const find = (platform: string, handle: string) => script.find((s) =>
    s.account.platform === platform && s.account.handle === handle);
  const source = { kind: "provider", providerData: "scripted" } as const;
  async function stamp() {
    const n = await clock.now();
    return n.ok ? n.instant : "2026-12-06T09:00:00.000Z";
  }
  const port: MarketingPublicFigures = {
    can: async (_c, p) => served.has(p),
    account: async (_c, w) => {
      calls.account += 1;
      if (!served.has(w.platform)) return marketingRefuse("not-offered",
        "the scripted source does not serve that platform");
      const s = find(w.platform, w.handle);
      if (!s) return marketingRefuse("not-found", "no such account");
      return marketingOk({ account: { ...s.account,
        readAt: await stamp(), source } });
    },
    posts: async (_c, q) => {
      calls.posts += 1;
      if (!served.has(q.platform)) return marketingRefuse("not-offered",
        "the scripted source does not serve that platform");
      const s = find(q.platform, q.handle);
      if (!s) return marketingRefuse("not-found", "no such account");
      const all = s.posts.filter((p) => p.postedAt.slice(0, 10) >= q.since);
      const take = Math.min(q.max, s.cutAt ?? q.max);
      const readAt = await stamp();
      return marketingOk({ complete: all.length <= take,
        posts: all.slice(0, take).map((p) => ({ ...p, readAt, source })),
        notRead: s.postsNotRead ?? [] });
    },
  };
  return { port, test: { calls } };
}
