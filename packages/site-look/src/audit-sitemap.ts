// A sitemap read as the protocol says: a urlset or a sitemap index,
// each entry's address and date, and the alternate-language links some
// entries carry (xhtml:link). Sources, read 2026-12-10: sitemaps.org
// protocol (at most 50,000 URLs and 50MB uncompressed in a file, UTF-8,
// entity-escaped, lastmod in W3C Datetime, a location under 2,048
// characters) and Google's localized-versions page for the links.

export const SITEMAP_MAX_URLS = 50_000;
export const SITEMAP_MAX_BYTES = 52_428_800;

export type Alternate = { lang: string; href: string };
export type Entry = { loc: string; lastmod: string | null;
  alternates: Alternate[] };
export type Sitemap = { kind: "urlset" | "index" | "bad";
  entries: Entry[]; problems: string[] };

const unescape = (s: string) => s.replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&apos;/g, "'")
  .replace(/&amp;/g, "&").trim();

const TIME = "T\\d\\d:\\d\\d(:\\d\\d(\\.\\d+)?)?(Z|[+-]\\d\\d:\\d\\d)";
const W3C = new RegExp(`^\\d{4}(-\\d\\d(-\\d\\d(${TIME})?)?)?$`);

function alternates(block: string): Alternate[] {
  const out: Alternate[] = [];
  for (const m of block.matchAll(/<xhtml:link\b([^>]*)>/g)) {
    const attr = (n: string) => new RegExp(`${n}\\s*=\\s*["']([^"']*)["']`)
      .exec(m[1]!)?.[1];
    const rel = attr("rel");
    const lang = attr("hreflang");
    const href = attr("href");
    if (rel === "alternate" && lang && href) {
      out.push({ lang, href: unescape(href) });
    }
  }
  return out;
}

function entriesOf(xml: string, tag: "url" | "sitemap"): Entry[] {
  const re = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "g");
  return [...xml.matchAll(re)].map((m) => ({
    loc: unescape(/<loc>([\s\S]*?)<\/loc>/.exec(m[1]!)?.[1] ?? ""),
    lastmod: unescape(/<lastmod>([\s\S]*?)<\/lastmod>/.exec(m[1]!)?.[1]
      ?? "") || null,
    alternates: alternates(m[1]!) }));
}

function checkEntry(e: Entry, i: number, hosts: readonly string[]) {
  const out: string[] = [];
  let u: URL | null = null;
  try { u = new URL(e.loc); } catch { /* reported below */ }
  if (u === null || !/^https?:$/.test(u.protocol)) {
    out.push(`entry ${i + 1}: the address is not a full web address`);
  } else if (!hosts.includes(u.hostname.toLowerCase())) {
    out.push(`entry ${i + 1}: ${u.hostname} is not one of the site's hosts`);
  }
  if (e.loc.length >= 2048) out.push(`entry ${i + 1}: address too long`);
  if (e.lastmod !== null && !W3C.test(e.lastmod)) {
    out.push(`entry ${i + 1}: lastmod "${e.lastmod}" is not W3C Datetime`);
  }
  return out;
}

/** Reads a sitemap's text; `hosts` are the client's own hosts. */
export function parseSitemap(xml: string,
  hosts: readonly string[]): Sitemap {
  const bytes = Buffer.byteLength(xml);
  const kind = /<urlset\b/.test(xml) ? "urlset" as const
    : /<sitemapindex\b/.test(xml) ? "index" as const : "bad" as const;
  if (kind === "bad") return { kind, entries: [],
    problems: ["not a sitemap: no urlset or sitemapindex"] };
  const entries = entriesOf(xml, kind === "urlset" ? "url" : "sitemap");
  const problems = entries.flatMap((e, i) => checkEntry(e, i, hosts));
  if (entries.length > SITEMAP_MAX_URLS) {
    problems.push(`more than ${SITEMAP_MAX_URLS} entries in one file`);
  }
  if (bytes > SITEMAP_MAX_BYTES) problems.push("larger than 50MB");
  if (entries.length === 0) problems.push("no entries");
  const dup = entries.length - new Set(entries.map((e) => e.loc)).size;
  if (dup > 0) problems.push(`${dup} address(es) listed more than once`);
  return { kind, entries, problems };
}
