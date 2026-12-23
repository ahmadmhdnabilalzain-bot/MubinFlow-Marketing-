import { hostOf } from "./uae";
import type { SearchProvider, SiteFacts } from "./types";

const RESERVED = new Set(["p", "reel", "reels", "explore", "accounts",
  "tv", "stories", "about", "directory", "share", "web"]);

/** The handle in an Instagram address, or undefined. */
export function handleOf(url: string): string | undefined {
  let u: URL;
  try { u = new URL(url); } catch { return undefined; }
  if (hostOf(url) !== "instagram.com") return undefined;
  const seg = u.pathname.split("/").filter(Boolean)[0]?.toLowerCase();
  if (!seg || RESERVED.has(seg) || !/^[a-z0-9._]{1,30}$/u.test(seg))
    return undefined;
  return seg;
}

/** From the shop's own links first, then from a search. */
export async function findHandle(site: SiteFacts, search: SearchProvider):
Promise<{ handle?: string; how: string }> {
  for (const l of site.links) {
    const h = handleOf(l);
    if (h) return { handle: h, how: "site link" };
  }
  const hits = await search.search(
    `site:instagram.com ${site.name} ${hostOf(site.url)}`);
  const name = site.name.toLowerCase().replace(/&/gu, "and")
    .replace(/[^a-z0-9]/gu, "");
  for (const hit of hits) {
    const h = handleOf(hit.url);
    const flat = h?.replace(/[._]/gu, "");
    // Three letters or fewer sit inside almost any name.
    if (h && flat && (flat === name || (flat.length > 3 && name.length > 3
      && (flat.includes(name.slice(0, 6))
        || name.includes(flat.slice(0, 6)))))) return { handle: h,
      how: "search" };
  }
  return { how: "no handle found" };
}
