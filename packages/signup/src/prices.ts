// The price table (LEDGER 4qq, 4qs, 4qy): the full price of each
// service, in whole fils, set by the owner and nowhere else. It is
// empty today, so no order has a price and none can be paid. There is
// no deposit and no manual adjustment: an order is for the price here.
import { readFileSync } from "node:fs";
import { toFils, type Fils } from "./money";

/** Service -> net price in fils. */
export type PriceTable = Readonly<Record<string, Fils>>;

/** The table of the product: empty until the owner sets prices. */
export const MARKETING_PRICE_TABLE: PriceTable = Object.freeze({});

/** The net price of a service, or null when none is set. */
export function marketingPriceOf(t: PriceTable, service: string):
Fils | null {
  const f = Object.hasOwn(t, service) ? t[service] : undefined;
  return typeof f === "number" && Number.isInteger(f) && f > 0 ? f : null;
}

/** Reads the owner's file: `{ "website": "1234.00" }`. A price that
 * is not an amount is left out, so it reads as no price. */
export function marketingPriceTableOf(json: unknown): PriceTable {
  const out: Record<string, Fils> = {};
  if (json === null || typeof json !== "object") return out;
  for (const [k, v] of Object.entries(json)) {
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
