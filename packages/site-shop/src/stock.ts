// What is taken from the client's stock, in one ledger that is only
// ever written over the version read: two servers cannot both sell the
// last one. The client's own count is never changed here.
import type { Catalog } from "./catalog";

export type Ledger = {
  /** The client's count of each product, as last seen. */
  stated: Record<string, number>;
  /** `gone`: delivered, so a new count by the client leaves it out. */
  taken: { order: string; productId: string; qty: number;
    gone?: boolean }[];
};

export const emptyLedger = (): Ledger => ({ stated: {}, taken: [] });

const used = (l: Ledger, id: string): number => l.taken
  .filter((t) => t.productId === id).reduce((s, t) => s + t.qty, 0);

/** A new count from the client already leaves out what was delivered. */
function restated(l: Ledger, catalog: Catalog): Ledger {
  const fresh = new Set([...catalog.products.values()]
    .filter((p) => l.stated[p.id] !== undefined
      && l.stated[p.id] !== p.stock).map((p) => p.id));
  const stated = { ...l.stated };
  for (const p of catalog.products.values()) stated[p.id] = p.stock;
  return { stated,
    taken: l.taken.filter((t) => !(t.gone && fresh.has(t.productId))) };
}

/** The catalogue with what is left to sell. */
export function remaining(l: Ledger, catalog: Catalog): Catalog {
  const now = restated(l, catalog);
  const products = new Map([...catalog.products].map(([id, p]) =>
    [id, { ...p, stock: Math.max(0, p.stock - used(now, id)) }]));
  return { ...catalog, products };
}

/** The ledger with the order's lines taken; null when any of them is
 * no longer there. */
export function reserved(
  l: Ledger, catalog: Catalog, order: string,
  lines: { productId: string; qty: number }[],
): Ledger | null {
  const now = restated(l, catalog);
  const left = remaining(now, catalog);
  if (lines.some((x) =>
    x.qty > (left.products.get(x.productId)?.stock ?? 0))) return null;
  return { ...now, taken: [...now.taken, ...lines.map((x) =>
    ({ order, productId: x.productId, qty: x.qty }))] };
}

export const unreserved = (l: Ledger, order: string): Ledger =>
  ({ ...l, taken: l.taken.filter((t) => t.order !== order) });

export const delivered = (l: Ledger, order: string): Ledger =>
  ({ ...l, taken: l.taken.map((t) =>
    t.order === order ? { ...t, gone: true } : t) });
