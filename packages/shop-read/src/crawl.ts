// Product pages when the shop has no API. First the sitemaps (product
// addresses first); with none, a crawl of the client's own host. The
// page limit is 2,000; hitting it is reported, never hidden.
import { parseHTML } from "linkedom";
import { map } from "@payroll/marketing-web-read";
import { readProductPage } from "./page";
import { MAX_PAGES, type Fetcher, type Product } from "./types";
import type { LiveOptions } from "./fetcher";

const ACTING = new RegExp("/(log-?in|sign-?in|sign-?up|register|log-?out"
  + "|cart|checkout|account|wishlist|subscribe)(/|$|\\?)", "i");
const FILE = /\.(jpe?g|png|gif|webp|svg|pdf|css|js|ico|xml|zip|mp4)$/i;
const PRODUCTY = /\/(products?|shop|item|p)\//i;

export type Pages = { products: Product[]; capped: boolean;
  visited: string[]; notes: string[] };

async function read(f: Fetcher, urls: string[], limit: number):
  Promise<Pages> {
  const products: Product[] = [];
  const visited: string[] = [];
  for (const u of urls.slice(0, limit)) {
    const g = await f.get(u);
    if (g === null || g.status >= 300) continue;
    visited.push(u);
    const p = readProductPage(g.body, g.finalUrl);
    if (p !== null) products.push(p);
  }
  return { products, capped: urls.length > limit, visited, notes: [] };
}

/** Sitemap addresses on the host, product-looking ones first. */
export async function viaSitemap(f: Fetcher, origin: string,
  o: LiveOptions, limit = MAX_PAGES): Promise<Pages | null> {
  const m = await map(origin, { ...o, limit: 100000,
    sitemapOnly: true }).catch(() => null);
  if (m === null) return null;
  const all = m.urls.filter((u) => !FILE.test(new URL(u).pathname)
    && !ACTING.test(new URL(u).pathname));
  const prod = all.filter((u) => PRODUCTY.test(new URL(u).pathname));
  if (prod.length === 0) return null;
  const r = await read(f, [...new Set(prod)], limit);
  return { ...r, notes: [`${prod.length} product addresses in sitemaps`] };
}

function linksOf(html: string, base: string, host: string): string[] {
  const { document: d } = parseHTML(html);
  const out: string[] = [];
  for (const a of d.querySelectorAll("a[href]")) {
    try {
      const u = new URL(a.getAttribute("href") ?? "", base);
      u.hash = "";
      if (u.hostname === host && /^https?:$/.test(u.protocol)
        && !FILE.test(u.pathname) && !ACTING.test(u.pathname)) {
        out.push(u.href);
      }
    } catch { /* skip */ }
  }
  return out;
}

/** Breadth-first over the host, up to `limit` pages. */
export async function viaCrawl(f: Fetcher, origin: string,
  limit = MAX_PAGES): Promise<Pages> {
  const host = new URL(origin).hostname;
  const queue = [`${origin}/`];
  const seen = new Set(queue);
  const products: Product[] = [];
  const visited: string[] = [];
  let capped = false;
  while (queue.length > 0) {
    if (visited.length >= limit) { capped = true; break; }
    const u = queue.shift() as string;
    const g = await f.get(u);
    if (g === null || g.status >= 300 || !g.type.includes("html")) {
      continue;
    }
    visited.push(u);
    const p = readProductPage(g.body, g.finalUrl);
    if (p !== null) products.push(p);
    for (const l of linksOf(g.body, g.finalUrl, host)) {
      if (!seen.has(l)) { seen.add(l); queue.push(l); }
    }
  }
  return { products, capped, visited,
    notes: [`crawled ${visited.length} pages of ${host}`] };
}
