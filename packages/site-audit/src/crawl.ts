// The pages of a site, read as a visitor reaches them: the home page,
// its other-language versions, the links on it, the sitemap's pages,
// then links found on the way, within the page cap.
import { Disallowed, type Fetcher } from "./fetch";
import { factsOf } from "./parse";
import { keyOf, notAPage, sameSite } from "./site";
import { readFiles, type Files } from "./sitemaps";
import type { Facts, Got } from "./types";

export interface Bad { url: string; status: number; why: string;
  from: string[] }

export interface Crawl { pages: Facts[]; bad: Bad[];
  skipped: { url: string; why: string }[]; files: Files;
  /** Each internal target and the pages that link to it. */
  refs: Map<string, string[]>; attempted: Set<string>;
  /** True when the page cap stopped the crawl with pages unread. */
  capped: boolean }

function enqueue(c: Crawl, q: string[], seen: Set<string>, host: string,
  from: string, hrefs: string[]): void {
  for (const h of hrefs) {
    let u: URL;
    try { u = new URL(h); } catch { continue; }
    if (!/^https?:$/.test(u.protocol) || !sameSite(u.hostname, host)) continue;
    const k = keyOf(h);
    const refs = c.refs.get(k) ?? [];
    if (from !== "") refs.push(from);
    c.refs.set(k, refs);
    const why = notAPage(u);
    if (why !== null) { skip(c, k, why, seen); continue; }
    if (!seen.has(k)) { seen.add(k); q.push(k); }
  }
}

function skip(c: Crawl, url: string, why: string, seen: Set<string>) {
  if (seen.has(`skip:${url}`)) return;
  seen.add(`skip:${url}`);
  c.skipped.push({ url, why });
}

/** `host`: the client's own, or null for the address asked for, which
 * may rightly move to their new domain. */
async function visit(f: Fetcher, c: Crawl, url: string,
  host: string | null): Promise<Facts | null> {
  c.attempted.add(url);
  let got: Got;
  try { got = await f.get(url); } catch (e) {
    const why = e instanceof Disallowed ? e.message
      : String((e as Error).message).split("\n")[0] as string;
    if (e instanceof Disallowed) c.skipped.push({ url, why });
    else c.bad.push({ url, status: 0, why, from: [] });
    return null;
  }
  if (got.status >= 400) {
    c.bad.push({ url, status: got.status, why: `HTTP ${got.status}`,
      from: [] });
    return null;
  }
  if (!/html/.test(got.type)) {
    c.skipped.push({ url, why: `not a page (${got.type || "no type"})` });
    return null;
  }
  if (host !== null && !sameSite(new URL(got.finalUrl).hostname, host)) {
    c.skipped.push({ url, why: "moves to another site" });
    return null;
  }
  return factsOf(got);
}

/** Reads up to `max` pages from `start`. */
export async function crawl(f: Fetcher, start: string, max: number):
  Promise<Crawl> {
  const host = new URL(start).hostname;
  const files = await readFiles(f, start);
  const c: Crawl = { pages: [], bad: [], skipped: [], files,
    refs: new Map(), attempted: new Set(), capped: false };
  const seen = new Set<string>([keyOf(start)]);
  const q: string[] = [keyOf(start)];
  let sitemapDone = false;
  while (q.length > 0 && c.attempted.size < max) {
    const url = q.shift() as string;
    const facts = await visit(f, c, url,
      url === keyOf(start) ? null : host);
    if (facts !== null) {
      c.pages.push(facts);
      seen.add(keyOf(facts.finalUrl));
      const alt = facts.alternates.map((a) => a.href);
      enqueue(c, q, seen, host, facts.finalUrl, [...alt,
        ...facts.links.map((l) => l.href)]);
    }
    if (!sitemapDone) {
      sitemapDone = true;
      enqueue(c, q, seen, host, "", files.urls);
    }
  }
  c.capped = q.length > 0;
  for (const b of c.bad) b.from = c.refs.get(b.url) ?? [];
  return c;
}
