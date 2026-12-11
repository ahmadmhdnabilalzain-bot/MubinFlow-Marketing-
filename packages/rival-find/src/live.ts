import type { IgReader, SearchProvider, SiteReader } from "./types";

const OFF = "live adapter is off: no key is stored";

/** Live adapters are off unless a key is stored; they never call out
 * without one. Wiring to a real provider is round 64. */
export function liveSearch(key: string | undefined): SearchProvider {
  return { search: async () => {
    if (!key) throw new Error(OFF);
    throw new Error("live search is not wired yet");
  } };
}
export function liveSites(key: string | undefined): SiteReader {
  return { read: async () => {
    if (!key) throw new Error(OFF);
    throw new Error("live site reader is not wired yet");
  } };
}

/** The slice of public-provider this package uses. */
export interface PublicAccountPort {
  account(c: unknown, q: { platform: "instagram"; handle: string }):
  Promise<{ ok: boolean; account?: { followers?: number;
    verified?: boolean; postCount?: number } }>;
  posts(c: unknown, q: { platform: "instagram"; handle: string;
    since: string; max: number }):
  Promise<{ ok: boolean; posts?: unknown[] }>;
}

/** Reads Instagram through public-provider. `verified` stays
 * undefined (unknown) when the provider does not give it. */
export function igFromProvider(p: PublicAccountPort, ctx: unknown):
IgReader {
  return {
    profile: async (handle) => {
      const r = await p.account(ctx, { platform: "instagram", handle });
      if (!r.ok || !r.account) return undefined;
      const a = r.account;
      return { handle,
        ...(a.followers !== undefined ? { followers: a.followers } : {}),
        ...(a.verified !== undefined ? { verified: a.verified } : {}),
        ...(a.postCount !== undefined ? { postCount: a.postCount }
          : {}) };
    },
    postsSince: async (handle, since) => {
      const r = await p.posts(ctx, { platform: "instagram", handle,
        since, max: 30 });
      return r.ok && r.posts ? r.posts.length : undefined;
    },
  };
}
