/**
 * The sector products under the MubinFlow brand. One entry here (and its
 * two dictionary entries, `sectors.<id>`) puts a new product in the hero
 * stack. A missing Arabic entry is a compile error. A product that is not
 * live carries no feature copy and no link: name and "coming soon" only.
 */
export type SectorStatus = "live" | "soon";

export interface Sector {
  id: "insurance" | "marketing" | "projects" | "legal" | "events" | "fnb";
  status: SectorStatus;
  /** Where the card goes. Null: no link (it has no page yet). */
  href: string | null;
  /** A link that leaves this site. */
  external?: boolean;
}

// The marketing address is a placeholder until the site exists.
export const MARKETING_URL = "https://marketing.mubinflow.ae/";

export const SECTORS: readonly Sector[] = [
  { id: "insurance", status: "live", href: "#contact" },
  { id: "marketing", status: "live", href: MARKETING_URL, external: true },
  { id: "projects", status: "soon", href: null },
  { id: "legal", status: "soon", href: null },
  { id: "events", status: "soon", href: null },
  { id: "fnb", status: "soon", href: null },
];

export type SectorId = Sector["id"];
