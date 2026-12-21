// Which business types a keyword theme is about, and what the client's
// own pages say (S10). The form gives a wide sector; a page of the
// client (a path word or an audit element) names the narrow type. The
// ids are ids of the client store's `sectors` group, not words.
import { marketingClientLine } from "@payroll/contract";
import type { FindingIn } from "./search-set";
import type { Term } from "./search-themes";

/** The narrow types of each wide sector of the form, the likeliest
 * first. A type without a page of the client is offered as a guess to
 * confirm: the theme says so (`basis: "sector pack"`). */
export const SECTOR_TYPES: Record<string, string[]> = {
  food: ["cafe", "bakery", "patisserie", "specialty-coffee", "juice",
    "ice-cream", "fast-food", "restaurant-arabic"],
  retail: ["fashion-women", "jewellery", "perfume", "furniture",
    "electronics", "online-store", "florist", "supermarket"],
  health: ["clinic-general", "dental", "dermatology", "aesthetic-clinic",
    "eye", "physio", "pharmacy"],
  beauty: ["salon-women", "barber", "spa", "nails-lashes", "makeup", "gym"],
  property: ["broker", "developer", "holiday-homes", "property-management",
    "interior-design"],
  education: ["nursery", "school", "tutoring", "language", "training",
    "university"],
  hospitality: ["hotel", "resort", "hotel-apartments", "tour-operator",
    "desert-marine", "wedding-venue"],
  automotive: ["dealer-used", "dealer-new", "rental", "garage",
    "detailing", "spare-parts"],
  professional: ["law", "audit-tax", "consultancy", "business-setup",
    "marketing-agency", "recruitment", "insurance"],
  trades: ["cleaning", "maintenance", "ac-plumbing", "pest", "landscaping",
    "moving", "laundry"],
  technology: ["software", "it-support", "telecom-iot", "printing"],
  other: [],
};

export type ThemeType = { id: string; kin: string[]; url?: string;
  pages: string[] };

const MAX_THEMES = 3;
const MAX_KIN = 3;
const decode = (s: string) => {
  try { return decodeURIComponent(s); } catch { return s; }
};

/** The path of a page: the host is the client's name, not a page word. */
const pathOf = (url: string) => {
  try { return new URL(url).pathname; } catch { return ""; }
};

/** The pages the audit read, each with the text it shows: the path,
 * and the elements and values the audit quoted. */
function pagesRead(findings: FindingIn[], site: string) {
  const text = new Map<string, string>([[site, ""]]);
  for (const f of findings) {
    for (const e of f.evidence) {
      text.set(e.url, `${text.get(e.url) ?? ""} ${e.element ?? ""} `
        + `${e.value ?? ""}`);
    }
  }
  return [...text].map(([url, extra]) => ({ url,
    text: `${decode(pathOf(url))} ${extra}`.toLowerCase() }));
}

/** A type is named by a page when one of its id words (four letters or
 * more) or its whole Arabic label is on the page. */
function named(id: string, text: string): boolean {
  const ar = marketingClientLine(`sectors.${id}`).ar.toLowerCase();
  const words = id.split("-").filter((w) => w.length >= 4);
  return text.includes(ar) || words.some((w) => new RegExp(
    `(^|[^a-z])${w}`).test(text));
}

/** The themes' types for a sector: the narrow types the client's pages
 * name (up to three), else the sector's two likeliest. */
export function themeTypes(sector: string, findings: FindingIn[],
  site: string): ThemeType[] {
  const list = SECTOR_TYPES[sector] ?? [];
  const pages = pagesRead(findings, site);
  const hit = list.filter((id) => pages.some((p) => named(id, p.text)));
  const chosen = (hit.length > 0 ? hit : list.slice(0, 2))
    .slice(0, MAX_THEMES);
  return chosen.map((id) => {
    const mine = pages.filter((p) => named(id, p.text));
    return { id, kin: list.filter((k) => k !== id && !chosen.includes(k))
      .slice(0, MAX_KIN), ...(mine[0] ? { url: mine[0].url } : {}),
    pages: mine.map((p) => p.url) };
  });
}

const LATIN = /[a-z]/i;
const ARABIC = /[\u0600-\u06FF]/;
const JUNK = new Set(["index", "html", "htm", "php", "home", "page"]);

/** The words a page's own address says, as one term in the language it
 * is written in. The other language stays null. */
export function pageWords(url: string): Term[] {
  let path = "";
  try { path = new URL(url).pathname; } catch { return []; }
  const seg = decode(path).split("/").filter(Boolean).pop() ?? "";
  const words = seg.split(/[-_+.\s]+/).filter((w) => w.length > 1
    && !JUNK.has(w.toLowerCase()) && !/^\d+$/.test(w));
  if (words.length === 0) return [];
  const phrase = words.join(" ").toLowerCase();
  if (ARABIC.test(phrase)) return [{ en: null, ar: phrase,
    source: "page", from: url }];
  return LATIN.test(phrase) ? [{ en: phrase, ar: null, source: "page",
    from: url }] : [];
}
