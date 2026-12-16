// A made-up site for the survey's proof: thirty pages in two languages
// with the footer links of four profiles, and the profiles' public
// pages as a platform shows them (two show something, two do not).
import type { MarketingPageRead } from "@payroll/contract";

export const ORIGIN = "https://dune-bakery.example";
export const PROFILES = {
  instagram: "https://www.instagram.com/dune.bakery/",
  facebook: "https://www.facebook.com/dunebakery",
  tiktok: "https://www.tiktok.com/@dune.bakery",
  linkedin: "https://www.linkedin.com/company/dune-bakery",
} as const;

export type WorldPage = { path: string; kind: string; lang: string };

/** The thirty pages: fifteen in each of English and Arabic. */
export function worldPages(): WorldPage[] {
  const out: WorldPage[] = [];
  for (const lang of ["en", "ar"]) {
    const p = lang === "en" ? "" : "/ar";
    out.push({ path: `${p}/`, kind: "home", lang });
    for (let i = 1; i <= 9; i++) {
      out.push({ path: `${p}/services/s${i}`, kind: "service", lang });
    }
    out.push({ path: `${p}/about`, kind: "about", lang },
      { path: `${p}/contact`, kind: "contact", lang },
      { path: `${p}/blog/g1`, kind: "guide", lang },
      { path: `${p}/blog/g2`, kind: "guide", lang },
      { path: `${p}/privacy`, kind: "legal", lang });
  }
  return out;
}

const link = (text: string, address: string, place: "header" | "footer"
  | "body") => ({ text, address, own: address.startsWith(ORIGIN), place });

/** What a page reads as: header links, body links, then footer links. */
function readOf(w: WorldPage, pages: WorldPage[]): MarketingPageRead {
  const own = (p: WorldPage) => `${ORIGIN}${p.path}`;
  const header = pages.filter((p) => p.lang === w.lang && ["home", "about",
    "contact"].includes(p.kind)).map((p) => link(p.kind, own(p), "header"));
  const body = pages.filter((p) => p.lang === w.lang
    && ["service", "guide"].includes(p.kind)).map((p) =>
    link(p.path, own(p), "body"));
  const footer = Object.entries(PROFILES).map(([k, a]) =>
    link(k, a, "footer"));
  return { status: 200, address: own(w), title: `${w.kind} ${w.path}`,
    description: `A ${w.kind} page`, language: w.lang,
    headings: [{ level: 1, text: `${w.kind} ${w.path}` }],
    words: 240, links: [...header, ...footer, ...body], forms:
    w.kind === "contact" ? 1 : 0, canonical: null, hreflang: [],
    wall: false, dates: [], posts: [] } as never;
}

const profile = (over: Partial<MarketingPageRead>): MarketingPageRead => ({
  status: 200, address: "", title: "", description: "", language: "en",
  headings: [], words: 0, links: [], forms: 0, canonical: null,
  hreflang: [], wall: false, dates: [], posts: [], ...over } as never);

/** The public page of a profile, or null if the world has none. */
export function profileRead(address: string): MarketingPageRead | null {
  if (address.includes("instagram.com")) return profile({
    title: "Dune Bakery (@dune.bakery) • Instagram photos and videos",
    description: "12.5K Followers, 310 Following, 842 Posts - Fresh "
      + "sourdough daily in Dubai",
    headings: [{ level: 2, text: "dune.bakery" }],
    links: [link("order", "https://order.dune-bakery.example/", "body")],
    posts: [{ address: "https://www.instagram.com/p/AAA/",
      date: "2026-11-30T08:00:00Z" },
    { address: "https://www.instagram.com/reel/BBB/",
      date: "2026-11-28T08:00:00Z" }] });
  if (address.includes("facebook.com")) return profile({ wall: true,
    title: "Log in to Facebook" });
  if (address.includes("linkedin.com")) return profile({
    title: "Dune Bakery | LinkedIn", description: "Bakery - 2,100 "
      + "followers on LinkedIn. Fresh bread for Dubai.",
    headings: [{ level: 1, text: "Dune Bakery" }] });
  if (address.includes("tiktok.com")) return profile({});
  return null;
}

/** The map and the robots file of the site. */
export function worldFiles(pages = worldPages()): Record<string, string> {
  const urls = pages.map((p) => `<url><loc>${ORIGIN}${p.path}</loc></url>`);
  return {
    "/robots.txt": `User-agent: *\nSitemap: ${ORIGIN}/sitemap.xml\n`,
    "/sitemap.xml": "<?xml version=\"1.0\"?><urlset>" + urls.join("")
      + "</urlset>" };
}

/** The viewer's answers for the world: pages, profiles, files. */
export function worldAnswers(pages = worldPages(),
  o: { logos?: MarketingPageRead["logos"] } = {}) {
  const files = worldFiles(pages);
  const byAddress = new Map(pages.map((p) => [`${ORIGIN}${p.path}`, p]));
  return {
    read: (address: string, allowed: readonly string[]) => {
      let host = "";
      try { host = new URL(address).hostname; } catch { host = ""; }
      if (!allowed.includes(host)) return { address, refused:
        "the page left the client's own site" };
      const w = byAddress.get(address) ?? byAddress.get(`${address}/`)
        ?? byAddress.get(address.replace(/\/$/, ""));
      if (w) {
        const r = readOf(w, pages);
        return { address, read: w.kind === "home" && o.logos
          ? { ...r, logos: o.logos } : r };
      }
      const p = profileRead(address);
      return p ? { address, read: { ...p, address } }
        : { address, refused: "no such page" };
    },
    text: (address: string) => {
      const f = files[new URL(address).pathname];
      return f === undefined ? { text: "", status: 404 }
        : { text: f, status: 200 };
    } };
}
