// A maker picks the site blocks the brief asks for, and places them
// in a template's own layout. None of the four is part of any ready-
// made template: a site gets one only when its client needs it (4tj).
import type { SiteNeeds } from "./site-data";
import { marketingTemplateById } from "./registry";

export const SITE_BLOCK_IDS = ["site-form", "site-booking", "site-blog",
  "site-shop"] as const;

/** The block ids the brief's needs call for, in page order. */
export function marketingSiteBlocksFor(n: SiteNeeds): string[] {
  const out: string[] = [];
  if (n.selling === true) out.push("site-shop");
  if (n.appointments === true) out.push("site-booking");
  if (n.articles === true) out.push("site-blog");
  if (n.enquiries === true) out.push("site-form");
  return out;
}

/** A template's block list with the needed site blocks placed before
 * its closing call to action, contact or footer. The template's own
 * contact block is dropped when the site has its own form. */
export function marketingLayoutFor(templateId: string,
  n: SiteNeeds): string[] {
  const base = marketingTemplateById(templateId).blocks
    .filter((b) => !(n.enquiries === true && b === "contact"));
  const add = marketingSiteBlocksFor(n);
  const at = base.findIndex((b) => b === "cta" || b.startsWith("footer"));
  const cut = at < 0 ? base.length : at;
  return [...base.slice(0, cut), ...add, ...base.slice(cut)];
}
