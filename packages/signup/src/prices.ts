// The price table (LEDGER 4qq, 4qs, 4qy): the full price of each
// service, in whole fils, set by the owner in org/prices.json and
// nowhere else (5ca). A held row, or a price of 0 (not set yet), is no
// price: it cannot be paid. There is no deposit and no manual
// adjustment: an order is for the price here.
import { readFileSync } from "node:fs";
import { toFils, type Fils } from "./money";

/** Service -> net price in fils. */
export type PriceTable = Readonly<Record<string, Fils>>;

/** The built-in table is empty: the owner's file sets the prices. */
export const MARKETING_PRICE_TABLE: PriceTable = Object.freeze({});

/** The net price of a service, or null when none is set. */
export function marketingPriceOf(t: PriceTable, service: string):
Fils | null {
  const f = Object.hasOwn(t, service) ? t[service] : undefined;
  return typeof f === "number" && Number.isInteger(f) && f > 0 ? f : null;
}

/** org/prices.json as `{ service: "1234.00" }`: the rows a live order
 * may pay. The content packages are priced as `organic-social-n`.
 * `held` is a second lock on purpose, not a leftover: it is lifted with
 * the price when the owner names one. */
function rowsOf(items: unknown[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const x of items) {
    const r = x as { id?: unknown; price?: unknown; held?: unknown };
    if (typeof r?.id !== "string" || typeof r.price !== "number"
      || r.held === true) continue;
    out[r.id.replace(/^social-package-/, "organic-social-")] =
      r.price.toFixed(2);
  }
  return out;
}

/** Reads a price file: org/prices.json, or `{ "website": "1234.00" }`
 * as an override or a test gives it. A price that is not an amount
 * above zero is left out, so it reads as no price. */
export function marketingPriceTableOf(json: unknown): PriceTable {
  const out: Record<string, Fils> = {};
  if (json === null || typeof json !== "object") return out;
  const items = (json as { items?: unknown }).items;
  const flat = Array.isArray(items) ? rowsOf(items) : json;
  for (const [k, v] of Object.entries(flat)) {
    const f = typeof v === "string" ? toFils(v) : null;
    if (f !== null && f > 0) out[k] = f;
  }
  return Object.freeze(out);
}

/** The owner's file read into a table; a missing or unreadable file
 * is an empty table: no price, so nothing can be paid. */
export function loadPriceTable(file: string): PriceTable {
  try {
    return marketingPriceTableOf(JSON.parse(readFileSync(file, "utf8")));
  } catch {
    return MARKETING_PRICE_TABLE;
  }
}

/** The service id of the social content order (LEDGER 4uk). */
export const SOCIAL_CONTENT_SERVICE = "organic-social";

/** The row of the table that prices an order: a content order is
 * priced by its package, `organic-social-1` or `organic-social-2`
 * (4vf); a content order with no package has no row; any other
 * service is priced by its own id. */
export function priceKeyOf(o: { service?: string | undefined;
  package?: number | undefined }): string | null {
  if (o.service === undefined) return null;
  if (o.service !== SOCIAL_CONTENT_SERVICE) return o.service;
  return o.package === 1 || o.package === 2
    ? `${SOCIAL_CONTENT_SERVICE}-${o.package}` : null;
}

/** Whether an order's figures may stand on a page: never a 0, and no
 * figure for one whose price is not set (5ca): the reader is told the
 * price is shown before they pay. A study fee is the operator's own. */
export function marketingPriceShown(t: PriceTable, o: {
  service?: string | undefined; package?: number | undefined;
  tier?: string | undefined; state?: string | undefined;
  grossFils: number }): boolean {
  if (o.grossFils === 0) return false;
  if (o.state === "paid" || o.tier === "study") return true;
  const key = priceKeyOf(o);
  return key === null ? Object.keys(t).length > 0
    : marketingPriceOf(t, key) !== null;
}
