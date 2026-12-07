// The site's own map, and what a page is: pure functions of text and
// addresses, so the survey and its proof judge pages the same way.
import {
  MARKETING_PAGE_KINDS, type MarketingPageKind,
} from "@payroll/contract";

/** The map files a robots file names. */
export function marketingRobotsMaps(robots: string): string[] {
  return [...robots.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]!);
}

/** What a map file holds: more map files, and pages. */
export function marketingParseMap(xml: string):
  { maps: string[]; pages: string[] } {
  const index = /<sitemapindex\b/i.test(xml);
  const locs = [...xml.matchAll(/<loc>\s*([^<\s][^<]*?)\s*<\/loc>/gi)]
    .map((m) => m[1]!.replace(/&amp;/g, "&").trim());
  return index ? { maps: locs, pages: [] } : { maps: [], pages: locs };
}

const LANGS = new Set(["ar", "en", "fr", "ru", "zh", "hi", "ur", "de",
  "es", "fa", "tr", "it", "pt"]);

/** The language an address writes in its path or its name, or null. */
export function marketingLanguageOf(address: string): string | null {
  try {
    const u = new URL(address);
    const first = u.pathname.split("/")[1]?.toLowerCase() ?? "";
    const code = first.split(/[-_]/)[0]!;
    if (LANGS.has(code) && /^[a-z]{2}([-_][a-z]{2})?$/.test(first)) {
      return code;
    }
    const sub = u.hostname.split(".")[0]!.toLowerCase();
    return LANGS.has(sub) && u.hostname.split(".").length > 2 ? sub : null;
  } catch { return null; }
}

const WORDS: Record<string, readonly string[]> = {
  legal: ["privacy", "terms", "cookie", "cookies", "legal", "disclaimer",
    "policy", "policies", "refund", "returns", "conditions", "imprint",
    "الخصوصية", "الشروط"],
  contact: ["contact", "contacts", "reach", "locations", "location",
    "find-us", "book", "booking", "appointment", "enquiry", "inquiry",
    "اتصل", "تواصل", "contact-us"],
  about: ["about", "team", "story", "who-we-are", "company", "mission",
    "doctors", "people", "من-نحن", "عنا"],
  guide: ["blog", "guide", "guides", "article", "articles", "news",
    "insights", "journal", "learn", "resources", "faq", "faqs", "how-to",
    "tips", "advice", "stories", "مدونة", "مقالات"],
  service: ["service", "services", "treatment", "treatments", "product",
    "products", "solutions", "packages", "package", "pricing", "prices",
    "shop", "menu", "collections", "collection", "offers", "courses",
    "خدمات", "خدماتنا", "علاج"],
};

/** What a page is, from its address: the home page, or the first of
 * legal, contact, about, guide and service its path names; any other
 * page is "other". The page's own words decide only where the path
 * says nothing (see `marketingKindFromRead`). */
export function marketingKindOf(address: string): MarketingPageKind {
  let path = "";
  try { path = decodeURIComponent(new URL(address).pathname); } catch {
    return "other";
  }
  const parts = path.toLowerCase().split("/").filter((p) => p !== "");
  if (parts.length > 0 && LANGS.has(parts[0]!)) parts.shift();
  if (parts.length === 0) return "home";
  const tokens = parts.flatMap((p) => [p, ...p.split(/[-_.]/)]);
  for (const kind of ["legal", "contact", "about", "guide", "service"]) {
    if (tokens.some((t) => WORDS[kind]!.includes(t))) {
      return kind as MarketingPageKind;
    }
  }
  return "other";
}

/** A page the path called "other", judged by what it holds: a form
 * is a contact page. */
export function marketingKindFromRead(kind: MarketingPageKind,
  r: { forms: number; title: string }): MarketingPageKind {
  if (kind !== "other") return kind;
  return r.forms > 0 && /contact|book|enquir|اتصل/i.test(r.title)
    ? "contact" : kind;
}

/** The order pages are read in: kinds that carry the most judgement
 * first, so a cut falls on the least useful. */
export const MARKETING_KIND_ORDER: readonly MarketingPageKind[] =
  ["home", "service", "about", "contact", "guide", "other", "legal"];

/** An address as the survey keeps it: no fragment, no trailing slash
 * (except the root), host in lower case. */
export function marketingPageAddress(address: string): string {
  try {
    const u = new URL(address);
    u.hash = "";
    const s = u.href;
    return u.pathname === "/" && u.search === "" ? s
      : s.replace(/\/+$/, "");
  } catch { return address; }
}

const FILE = new RegExp("\\.(jpe?g|png|gif|webp|svg|pdf|zip|mp4|mov|css|"
  + "js|xml|ico|docx?|xlsx?)$", "i");

/** Whether an address is a page of the site's own hosts (a file that
 * is not a page is left out). */
export function marketingIsPage(address: string,
  hosts: readonly string[]): boolean {
  try {
    const u = new URL(address);
    return hosts.includes(u.hostname.toLowerCase())
      && !FILE.test(u.pathname);
  } catch { return false; }
}

export { MARKETING_PAGE_KINDS };
