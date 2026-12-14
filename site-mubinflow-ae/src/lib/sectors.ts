/**
 * The sector products under the MubinFlow brand. One entry here (and its
 * two dictionary entries, `sectors.<id>`) puts a new product in the hero
 * stack. A missing Arabic entry is a compile error. A product that is not
 * live carries no feature copy, date or price (LEDGER 4ij).
 *
 * Where a card leads (LEDGER 4il): "external" is the one exception, the
 * Marketing product's own site; every other card is "contact": the form
 * on this page with that product selected.
 */
export type SectorStatus = "live" | "soon";

export interface Sector {
  id:
    | "marketing"
    | "insurance"
    | "projects"
    | "legal"
    | "fnb"
    | "events"
    | "facilities"
    | "factories";
  status: SectorStatus;
  kind: "contact" | "external";
  /** A real screen of the product (live products only), under
   * public/products, with its size. Shown on the card and, in the 3D
   * scene, as the texture on the product's block. */
  screen?: { src: string; width: number; height: number };
}

// The marketing address is a placeholder until the site exists.
export const MARKETING_URL = "https://marketing.mubinflow.ae/";

export const SECTORS: readonly Sector[] = [
  {
    id: "marketing",
    status: "live",
    kind: "external",
    screen: { src: "/products/marketing-work.webp", width: 780, height: 520 },
  },
  {
    id: "insurance",
    status: "live",
    kind: "contact",
    screen: { src: "/products/insurance-renewals.webp", width: 1440, height: 500 },
  },
  { id: "projects", status: "soon", kind: "contact" },
  { id: "legal", status: "soon", kind: "contact" },
  { id: "fnb", status: "soon", kind: "contact" },
  { id: "events", status: "soon", kind: "contact" },
  { id: "facilities", status: "soon", kind: "contact" },
  { id: "factories", status: "soon", kind: "contact" },
];

export type SectorId = Sector["id"];

/** Where a card goes: its own site, or the contact form with the product
 * already selected (the form reads `?product=` on load). */
export function sectorHref(s: Sector, lang: string): string {
  if (s.kind === "external") return MARKETING_URL;
  const home = lang === "ar" ? "/ar/" : "/";
  return `${home}?product=${s.id}#contact`;
}
