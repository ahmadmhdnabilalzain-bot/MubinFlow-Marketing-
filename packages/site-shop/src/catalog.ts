// The catalogue. Every price is read from what the client gave
// (LEDGER 4ro): a row without one is refused, never filled in, and
// there is no default, discount or estimate anywhere in this package.
import {
  fail, ok, type ClientPrice, type Product, type Result, type Text,
} from "./types";

export type ClientRow = {
  id: string;
  name: Partial<Text>;
  description?: Partial<Text>;
  /** Whole fils, as the client stated. Missing or zero is refused. */
  priceFils?: number;
  statedBy?: string;
  statedAt?: string;
  stock?: number;
};

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A client's price from a stated number; refuses anything else. */
export function clientPrice(
  fils: unknown, statedBy: unknown, statedAt: unknown,
): Result<ClientPrice> {
  if (statedBy !== "client") {
    return fail("price-not-client", "a price must be the client's own");
  }
  if (typeof fils !== "number" || !Number.isInteger(fils) || fils <= 0) {
    return fail("price-missing", "the client has not stated a price");
  }
  if (typeof statedAt !== "string" || !ISO_DAY.test(statedAt)) {
    return fail("price-undated", "the client's price needs its date");
  }
  return ok({ fils, statedBy: "client", statedAt });
}

function text(t: Partial<Text> | undefined): Text | null {
  const en = t?.en?.trim() ?? "";
  const ar = t?.ar?.trim() ?? "";
  return en && ar ? { en, ar } : null;
}

/** One product from one client row; both languages are required. */
export function productFromRow(row: ClientRow): Result<Product> {
  const name = text(row.name);
  if (!row.id || !name) {
    return fail("row-name", "a product needs an id and a name in en and ar");
  }
  const price = clientPrice(row.priceFils, row.statedBy, row.statedAt);
  if (!price.ok) return fail(price.code, `${row.id}: ${price.reason}`);
  const stock = row.stock ?? 0;
  if (!Number.isInteger(stock) || stock < 0) {
    return fail("row-stock", `${row.id}: stock must be a whole number`);
  }
  const description = text(row.description) ?? name;
  return ok({ id: row.id, name, description, price: price.value, stock });
}

export type Catalog = {
  products: Map<string, Product>;
  rejected: { id: string; code: string; reason: string }[];
};

/** Reads the client's sheet; bad rows are listed, good rows are kept. */
export function loadCatalog(rows: ClientRow[]): Catalog {
  const products = new Map<string, Product>();
  const rejected: Catalog["rejected"] = [];
  for (const row of rows) {
    const p = productFromRow(row);
    if (!p.ok) rejected.push({ id: row.id, code: p.code, reason: p.reason });
    else if (products.has(p.value.id)) {
      rejected.push({ id: row.id, code: "row-duplicate",
        reason: `${row.id}: listed twice` });
    } else products.set(p.value.id, p.value);
  }
  return { products, rejected };
}
