// What is taken from the client's stock, in one ledger that is only
// ever written over the version read: two servers cannot both sell the
// last one. The client's own count is never changed here.
import type { Catalog } from "./catalog";

export type Ledger = {
  /** The client's count of each product, as last seen. */
  stated: Record<string, number>;
  /** `gone`: delivered, so a new count by the client leaves it out. */
  /** `by`: the latest call that asked for the lines. */
  taken: { order: string; productId: string; qty: number;
    gone?: boolean; by?: string }[];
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

/** What the client still holds: their count less what was delivered. */
export function onHand(l: Ledger, catalog: Catalog): Map<string, number> {
  const now = restated(l, catalog);
  return new Map([...catalog.products].map(([id, p]) => [id, Math.max(0,
    p.stock - used({ ...now, taken: now.taken.filter((t) => t.gone) },
      id))]));
}

/** The client states their count anew: it leaves out what has gone. */
export const recount = (l: Ledger, catalog: Catalog): Ledger => ({
  stated: Object.fromEntries([...catalog.products].map(([id, p]) =>
    [id, p.stock])),
  taken: l.taken.filter((t) => !t.gone) });

type Line = { productId: string; qty: number };

export const sameLines = (a: Line[], b: Line[]): boolean => {
  const key = (l: Line[]) =>
    l.map((x) => `${x.productId}:${x.qty}`).sort().join();
  return key(a) === key(b);
};

/** The ledger with the order's lines taken. An order that already
 * holds these lines takes nothing more. Null when any of them is no
 * longer there, or the order holds other lines. */
export function reserved(
  l: Ledger, catalog: Catalog, order: string, lines: Line[], by: string,
): Ledger | null {
  const now = restated(l, catalog);
  const held = now.taken.filter((t) => t.order === order);
  if (held.length) {
    return sameLines(held, lines) ? { ...now, taken: now.taken.map((t) =>
      t.order === order ? { ...t, by } : t) } : null;
  }
  const left = remaining(now, catalog);
  if (lines.some((x) =>
    x.qty > (left.products.get(x.productId)?.stock ?? 0))) return null;
  return { ...now, taken: [...now.taken, ...lines.map((x) =>
    ({ order, productId: x.productId, qty: x.qty, by }))] };
}

/** Lets the order's lines go; with `by`, only if no later call has
 * asked for them since. */
export const unreserved = (l: Ledger, order: string, by?: string): Ledger =>
  ({ ...l, taken: l.taken.filter((t) =>
    t.order !== order || (by !== undefined && t.by !== by)) });

export const delivered = (l: Ledger, order: string): Ledger =>
  ({ ...l, taken: l.taken.map((t) =>
    t.order === order ? { ...t, gone: true } : t) });
