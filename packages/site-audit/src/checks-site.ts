// Checks on the site as a whole: robots.txt, sitemap, errors, broken
// links and pictures, the http to https move, a way to get in touch,
// and the language links between pages.
import { checkHreflang } from "../../site-look/src/audit-hreflang";
import { allowed as robotsAllowed } from "../../site-look/src/audit-robots";
import type { Crawl } from "./crawl";
import { Disallowed, type Fetcher } from "./fetch";
import { checkPairs } from "./hreflang-pairs";
import { orphans } from "./orphans";
import { temporary } from "./redirects";
import { probePath, soft404 } from "./soft404";
import { Bag } from "./rules";
import { keyOf, sameSite } from "./site";
import type { Facts, Got } from "./types";

function files(bag: Bag, c: Crawl, start: string): void {
  const r = c.files.robots;
  const root = new URL("/robots.txt", start).href;
  if (r.status === 0 || r.status >= 500) bag.add("robots-unreachable", {
    url: root, value: `status ${r.status}` });
  else if (r.status >= 400) bag.add("robots-missing", { url: root,
    value: `status ${r.status}` });
  else if (!robotsAllowed(r.robots, "any-other-agent", "/")) {
    bag.add("robots-blocks-all", { url: root, element: "Disallow: /" });
  }
  const found = c.files.maps.filter((m) => m.parsed !== null);
  if (found.length === 0) bag.add("sitemap-missing", {
    url: new URL("/sitemap.xml", start).href,
    value: `status ${c.files.maps[0]?.status ?? 0}` });
  for (const m of found) {
    const why = m.parsed?.problems ?? [];
    if (why.length > 0) bag.add("sitemap-problems", { url: m.url,
      value: why.slice(0, 3).join("; ") });
  }
}

function sitemapUrls(bag: Bag, c: Crawl): void {
  const bad = new Map(c.bad.map((b) => [b.url, b]));
  const mapUrls = new Set(c.files.urls.map(keyOf));
  for (const u of mapUrls) {
    const b = bad.get(u);
    if (b) bag.add("sitemap-bad-urls", { url: u, value: b.why });
  }
  for (const p of c.pages) if (mapUrls.has(keyOf(p.url))
    && keyOf(p.finalUrl) !== keyOf(p.url)) bag.add("sitemap-bad-urls", {
    url: p.url, value: `moves to ${p.finalUrl}` });
}

function errors(bag: Bag, c: Crawl, start: string): void {
  for (const b of c.bad) {
    if (b.url === keyOf(start)) bag.add("home-unreachable", { url: b.url,
      value: b.why });
    else if (b.why.startsWith("redirect loop")) bag.add("redirect-loop", {
      url: b.url, value: b.why });
    else if (b.from.length === 0) bag.add("page-error", { url: b.url,
      value: b.why });
    else for (const from of b.from) bag.add("broken-link", { url: from,
      element: `a href=${b.url}`, value: b.why });
  }
}

async function head(f: Fetcher, url: string): Promise<Got | null> {
  try {
    const h = await f.get(url, "HEAD");
    return h.status === 405 || h.status === 501 ? await f.get(url) : h;
  } catch (e) {
    if (e instanceof Disallowed) return null;
    return { url, finalUrl: url, status: 0, chain: [], type: "", body: "",
      bytes: 0, headers: new Map() };
  }
}

async function links(bag: Bag, f: Fetcher, c: Crawl, max: number):
  Promise<void> {
  const acts = new Set(c.skipped.filter((s) => s.why === "a link that acts")
    .map((s) => s.url));
  const todo = [...c.refs.keys()].filter((k) => !c.attempted.has(k)
    && !acts.has(k)).slice(0, max);
  for (const k of todo) {
    const g = await head(f, k);
    if (g !== null && (g.status === 0 || g.status >= 400)) {
      for (const from of (c.refs.get(k) ?? []).slice(0, 3)) bag.add(
        "broken-link", { url: from, element: `a href=${k}`,
          value: g.status === 0 ? "no answer" : `HTTP ${g.status}` });
    }
  }
}

async function pictures(bag: Bag, f: Fetcher, pages: Facts[], max: number):
  Promise<void> {
  const host = new URL(pages[0]?.finalUrl ?? "http://x/").hostname;
  const seen = new Map<string, string>();
  for (const p of pages) for (const i of p.images) {
    if (!seen.has(i.src) && sameSite(new URL(i.src).hostname, host)) {
      seen.set(i.src, p.finalUrl);
    }
  }
  for (const [src, page] of [...seen].slice(0, max)) {
    const g = await head(f, src);
    if (g === null) continue;
    const el = `img src=${src}`;
    if (g.status === 0 || g.status >= 400) bag.add("image-broken", {
      url: page, element: el, value: `HTTP ${g.status}` });
    else if (g.bytes > 300 * 1024) bag.add("image-heavy", { url: page,
      element: el, value: `${Math.round(g.bytes / 1024)} KB` });
  }
}

async function https(bag: Bag, f: Fetcher, start: string): Promise<void> {
  const u = new URL(start);
  if (u.protocol !== "https:") return;
  const plain = `http://${u.host}/`;
  try {
    const g = await f.get(plain, "GET", false);
    if (!g.finalUrl.startsWith("https:")) bag.add("no-https-redirect", {
      url: plain, value: `answers ${g.status} without moving` });
  } catch { /* port 80 closed: nothing to redirect */ }
}

function languages(bag: Bag, pages: Facts[]): void {
  const set = pages.filter((p) => p.alternates.length > 0).map((p) => ({
    address: p.finalUrl, canonical: p.canonical,
    links: p.alternates }));
  for (const x of checkHreflang(set)) bag.add(x.code === "hreflang-no-return"
    ? "hreflang-no-return" : "hreflang-faults",
  { url: x.page, element: "link[rel=alternate][hreflang]", value: x.text });
}

const NEW_PAIRS: Record<string, string> = { code: "hreflang-language-code",
  "no-x-default": "hreflang-no-x-default",
  "lang-mismatch": "hreflang-lang-mismatch" };

function pairs(bag: Bag, pages: Facts[]): void {
  for (const x of checkPairs(pages)) {
    const id = NEW_PAIRS[x.kind];
    if (id !== undefined) bag.add(id, { url: x.page,
      element: "link[rel=alternate][hreflang]", value: x.text });
  }
}

function shape(bag: Bag, c: Crawl, start: string): void {
  for (const p of c.pages) {
    const why = soft404(p, keyOf(p.url) === keyOf(start));
    if (why !== null) bag.add("soft-404", { url: p.finalUrl, value: why });
    if (temporary(p.chain)) bag.add("redirect-temporary", { url: p.url,
      value: `${p.chain[0]?.status} to ${p.finalUrl}` });
  }
  for (const u of orphans(c)) bag.add("orphan-page", { url: u,
    value: "in the sitemap, no page links to it" });
}

async function probe(bag: Bag, f: Fetcher, start: string): Promise<void> {
  const u = new URL(probePath(), start).href;
  try {
    const g = await f.get(u);
    if (g.status === 200) bag.add("soft-404-probe", { url: u,
      value: "an address that cannot exist answered 200" });
  } catch { /* barred or no answer: nothing to say */ }
}

/** The site-wide checks; these read a little more than the crawl. */
export async function siteChecks(bag: Bag, f: Fetcher, c: Crawl,
  start: string, max: number): Promise<void> {
  files(bag, c, start);
  sitemapUrls(bag, c);
  errors(bag, c, start);
  languages(bag, c.pages);
  pairs(bag, c.pages);
  shape(bag, c, start);
  const home = c.pages.find((p) => keyOf(p.url) === keyOf(start));
  if (home && !home.contact) bag.add("no-contact-route", {
    url: home.finalUrl, element: "a[href^=tel:], a[href^=mailto:], form" });
  if (home) {
    await https(bag, f, start);
    await probe(bag, f, start);
    await links(bag, f, c, max);
    await pictures(bag, f, c.pages, max);
  }
}
