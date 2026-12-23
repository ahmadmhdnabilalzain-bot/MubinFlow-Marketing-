// What a site audit makes of what it read: the findings, each with a
// level (fix, check, note), a code, the page, and plain words. Pure:
// it reads the files and the crawl and nothing else. A finding is a
// reading of what was seen, within the rules we hold; none says a
// site is compliant or accepted by a search engine.
import type { Crawl, CrawlPage } from "./audit-crawl";
import { checkHreflang, type PageLinks } from "./audit-hreflang";
import { checkJsonLd } from "./audit-jsonld";
import type { Llms } from "./audit-llms";
import { allowed, readStatus, type Robots } from "./audit-robots";
import type { Sitemap } from "./audit-sitemap";

export type Level = "fix" | "check" | "note";
export type AuditFinding = { level: Level; code: string;
  page: string | null; text: string };

export type Files = {
  robots: { status: number; parsed: Robots | null };
  sitemaps: { address: string; status: number; parsed: Sitemap | null }[];
  llms: { status: number; parsed: Llms | null };
};

const f = (level: Level, code: string, page: string | null,
  text: string): AuditFinding => ({ level, code, page, text });

function fileFindings(x: Files): AuditFinding[] {
  const out: AuditFinding[] = [];
  const m = readStatus(x.robots.status);
  if (m === "none-all-allowed") out.push(f("note", "robots-missing", null,
    "No robots.txt: every crawler is treated as allowed."));
  if (m === "unreachable-all-disallowed") out.push(f("fix",
    "robots-unreachable", null, `robots.txt answered ${x.robots.status}: `
    + "crawlers following RFC 9309 treat the whole site as disallowed."));
  if (x.robots.parsed !== null && x.robots.parsed.sitemaps.length === 0) {
    out.push(f("note", "robots-no-sitemap", null,
      "robots.txt names no sitemap."));
  }
  if (x.sitemaps.length === 0) out.push(f("check", "sitemap-missing",
    null, "No sitemap was found at the usual place or in robots.txt."));
  for (const s of x.sitemaps) {
    if (s.parsed === null) out.push(f("fix", "sitemap-unreadable",
      s.address, `the sitemap answered ${s.status} or is not a sitemap`));
    else for (const p of s.parsed.problems) out.push(f("check",
      "sitemap-problem", s.address, p));
  }
  return out.concat(llmsFindings(x.llms));
}

function llmsFindings(l: Files["llms"]): AuditFinding[] {
  if (l.parsed === null) return [f("note", "llms-missing", null,
    "No llms.txt (a proposal, not a standard; optional).")];
  return l.parsed.problems.map((p) => f("check", "llms-problem", null, p));
}

function pageFindings(p: CrawlPage, robots: Robots | null) {
  const out: AuditFinding[] = [];
  const add = (l: Level, c: string, t: string) => out.push(f(l, c,
    p.address, t));
  if (p.refused !== null) return [f("check", "page-not-read", p.address,
    p.refused)];
  if (p.status >= 400 || p.status === 0) add("fix", "page-status",
    `the page answered ${p.status}`);
  if (p.hops.length > 1) add("check", "redirect-chain", `${p.hops.length} `
    + "redirects in a row before the page");
  for (const h of p.hops) if ([302, 303, 307].includes(h.status)) add(
    "check", "redirect-temporary", `${h.from} is a temporary redirect `
    + `(${h.status})`);
  if (p.title === "") add("check", "title-missing", "no title");
  if (p.canonical === null) add("check", "canonical-missing",
    "no canonical link");
  if (/noindex/i.test(p.robotsMark ?? "")) add("note", "noindex",
    "the page asks not to be indexed");
  if (p.lang === "") add("check", "lang-missing", "no lang on the page");
  if (robots !== null && !allowed(robots, "Googlebot",
    new URL(p.address).pathname)) add("check", "blocked-for-search",
    "robots.txt blocks Googlebot from this page");
  return out;
}

function jsonldFindings(p: CrawlPage): AuditFinding[] {
  return checkJsonLd(p.jsonld).flatMap((b) => b.issues.map((i) =>
    f("check", i.code, p.address, i.text)));
}

function dupTitles(pages: readonly CrawlPage[]): AuditFinding[] {
  const by = new Map<string, string[]>();
  for (const p of pages) if (p.title !== "" && p.status < 400) {
    const at = by.get(p.title) ?? [];
    if (!at.includes(p.finalAddress)) by.set(p.title,
      [...at, p.finalAddress]);
  }
  return [...by].filter(([, a]) => a.length > 1).map(([t, a]) => f(
    "check", "title-duplicate", a[0]!, `${a.length} pages share the `
    + `title "${t.slice(0, 60)}"`));
}

function mapFindings(files: Files, c: Crawl): AuditFinding[] {
  const crawled = new Map(c.pages.map((p) => [p.address, p]));
  const out: AuditFinding[] = [];
  for (const s of files.sitemaps) for (const e of s.parsed?.entries ?? []) {
    const p = crawled.get(new URL(e.loc, "http://x").href);
    if (p === undefined) continue;
    if (p.status >= 400) out.push(f("fix", "sitemap-dead", e.loc,
      `listed in the sitemap and answers ${p.status}`));
    if (/noindex/i.test(p.robotsMark ?? "")) out.push(f("check",
      "sitemap-noindex", e.loc, "listed in the sitemap and marked noindex"));
    if (p.hops.length > 0) out.push(f("check", "sitemap-redirect", e.loc,
      "listed in the sitemap and redirects elsewhere"));
  }
  return out;
}

/** The pages' language links, with those the sitemaps add. */
function linksOf(files: Files, c: Crawl): PageLinks[] {
  const maps = new Map<string, PageLinks>();
  for (const s of files.sitemaps) for (const e of s.parsed?.entries ?? []) {
    if (e.alternates.length > 0) maps.set(e.loc, { address: e.loc,
      canonical: null, links: e.alternates.map((a) => ({ lang: a.lang,
        href: a.href })) });
  }
  const pages = c.pages.filter((p) => p.refused === null
    && p.hreflang.length > 0).map((p): PageLinks => ({
    address: p.finalAddress, canonical: p.canonical === null ? null
      : URL.canParse(p.canonical, p.finalAddress)
        ? new URL(p.canonical, p.finalAddress).href : p.canonical,
    links: p.hreflang.map((h) => ({ lang: h.lang, href: h.href })) }));
  return [...maps.values(), ...pages];
}

/** Every finding of an audit, most serious first. */
export function findingsOf(files: Files, c: Crawl): AuditFinding[] {
  const all = [...fileFindings(files),
    ...c.pages.flatMap((p) => pageFindings(p, files.robots.parsed)),
    ...c.pages.flatMap(jsonldFindings), ...dupTitles(c.pages),
    ...mapFindings(files, c),
    ...checkHreflang(linksOf(files, c)).map((h) => f("check", h.code,
      h.page, h.text)),
    ...(c.capped ? [f("note", "crawl-capped", null,
      "The page cap was reached; pages beyond it were not read.")] : [])];
  const rank = { fix: 0, check: 1, note: 2 };
  const one = new Map(all.map((x) => [`${x.code}|${x.page}|${x.text}`, x]));
  return [...one.values()].sort((a, b) => rank[a.level] - rank[b.level]);
}
