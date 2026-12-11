// Stock: the brief's offer records whether the hero products are in
// stock, with a source and a date. A plan or a build that promotes a
// product that is out of stock is held: no money is spent on a sale
// the store cannot make.
import type { MarketingArtifactId } from "@payroll/contract";

/** The documents held while a promoted product is out of stock. */
export const MARKETING_STOCK_HELD: readonly MarketingArtifactId[] =
  ["paid-media-plan", "campaign-build"];

/** One product held back, and why. */
export type StockHold = { product: string;
  why: "out-of-stock" | "not-on-record" };

type Row = { product?: unknown; inStock?: unknown };

const norm = (s: string) => s.trim().toLowerCase();

function rowsOf(body: unknown): Row[] | "not-applicable" | undefined {
  const o = (typeof body === "object" && body !== null
    ? (body as Record<string, unknown>)["offerAndSalesProcess"] : undefined);
  const s = typeof o === "object" && o !== null
    ? (o as Record<string, unknown>)["heroStock"] : undefined;
  if (Array.isArray(s)) return s as Row[];
  return typeof s === "object" && s !== null && "notApplicable" in s
    ? "not-applicable" : undefined;
}

/** The promoted products held back by the brief's stock record: those
 * recorded out of stock, and those the record does not name. A business
 * that sells no goods records `notApplicable` and holds nothing. */
export function marketingStockHolds(body: unknown,
  promoted: readonly string[]): StockHold[] {
  const rows = rowsOf(body);
  if (rows === "not-applicable" || promoted.length === 0) return [];
  return promoted.flatMap((p): StockHold[] => {
    const row = (rows ?? []).find((r) => typeof r.product === "string"
      && norm(r.product) === norm(p));
    if (row === undefined) return [{ product: p, why: "not-on-record" }];
    return row.inStock === true ? []
      : [{ product: p, why: "out-of-stock" }];
  });
}

/** The sentence that names the products and why. */
export function marketingStockWhy(holds: readonly StockHold[]): string {
  return "Held: " + holds.map((h) => `${h.product} is ${h.why
    === "out-of-stock" ? "out of stock" : "not on the stock record"}`)
    .join("; ") + ".";
}
