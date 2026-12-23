import { buildQueries } from "./queries";
import { findHandle } from "./instagram";
import { nicheScore } from "./niche";
import { hostOf, uaeSignals } from "./uae";
import type { ClientBrief, FindOptions, Rejected, RivalResult,
  Scored } from "./types";

const DAY = 86_400_000;

/** Candidate sites from the search hits, one per host, not the client. */
async function candidates(b: ClientBrief, o: FindOptions,
  queries: string[]) {
  const seen = new Map<string, string>();
  // The client's own address, read the way a hit's address is read.
  const own = hostOf(`https://${b.host.replace(/^https?:\/\//iu, "")}`);
  for (const q of queries) {
    for (const h of await o.search.search(q)) {
      const host = hostOf(h.url);
      if (host === "instagram.com" || host === own) continue;
      if (!seen.has(host)) seen.set(host, h.url);
    }
  }
  return seen;
}

/** Find, check and rank the rivals of one client. */
export async function findRivals(b: ClientBrief, o: FindOptions):
Promise<RivalResult> {
  const queries = buildQueries(b);
  const rejected: Rejected[] = [];
  const kept: Scored[] = [];
  const minNiche = o.minNiche ?? 0.4;
  for (const [host, url] of await candidates(b, o, queries)) {
    const site = await o.sites.read(url);
    if (!site) { rejected.push({ host, url, reason: "site unreadable" });
      continue; }
    const n = nicheScore(b.categories, site.categories);
    const uae = uaeSignals(site);
    const base = { host, url, niche: n.score, uaeSignals: uae };
    if (n.score < minNiche) { rejected.push({ ...base,
      reason: `different line of business (niche ${n.score}; `
        + `${n.evidence[0]})` }); continue; }
    if (uae.length < 2) { rejected.push({ ...base,
      reason: `not clearly UAE (${uae.length} of 2 signals)` });
      continue; }
    const h = await findHandle(site, o.search);
    if (!h.handle) { rejected.push({ ...base,
      reason: "no Instagram handle found" }); continue; }
    const p = await o.instagram.profile(h.handle);
    if (!p) { rejected.push({ ...base,
      reason: `Instagram profile @${h.handle} unreadable` }); continue; }
    if (p.verified !== true) { rejected.push({ ...base,
      reason: p.verified === false ? `@${h.handle} is not verified`
        : `@${h.handle} verified status unknown` }); continue; }
    const since = new Date(o.now.getTime() - 90 * DAY).toISOString();
    const posts = await o.instagram.postsSince(h.handle, since);
    kept.push({ host, name: site.name, url, niche: n.score,
      nicheEvidence: n.evidence, uaeSignals: uae, handle: h.handle,
      ...(p.followers !== undefined ? { followers: p.followers } : {}),
      verified: true,
      ...(posts !== undefined ? { posts90d: posts } : {}) });
  }
  kept.sort((a, c) => c.niche - a.niche
    || (c.followers ?? 0) - (a.followers ?? 0)
    || (c.posts90d ?? 0) - (a.posts90d ?? 0));
  const top = kept.slice(0, o.top ?? 5);
  for (const r of kept.slice(top.length)) rejected.push({ host: r.host,
    url: r.url, niche: r.niche, uaeSignals: r.uaeSignals,
    reason: "ranked below the top five" });
  return { top, rejected, queries };
}
