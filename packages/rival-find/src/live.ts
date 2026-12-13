import { liveSearch } from "./live-search";
import { liveSites } from "./live-sites";
import type { IgReader } from "./types";

export { liveSearch, liveSites };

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
