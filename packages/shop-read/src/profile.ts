// Counts, categories and price bands of a catalogue.
import type { Band, CategoryRow, Product } from "./types";

export const effective = (p: Product): number | null =>
  p.salePrice ?? p.price;

export function counts(ps: Product[]) {
  const n = (a: Product["availability"]) =>
    ps.filter((p) => p.availability === a).length;
  return { total: ps.length, inStock: n("in-stock"),
    outOfStock: n("out-of-stock"), preOrder: n("pre-order"),
    unknown: n("unknown"),
    noPrice: ps.filter((p) => effective(p) === null).length,
    onSale: ps.filter((p) => p.salePrice !== null).length };
}

/** Products grouped by category; none named goes under "Uncategorised". */
export function categories(ps: Product[]): CategoryRow[] {
  const by = new Map<string, Product[]>();
  for (const p of ps) {
    const k = p.category?.trim() || "Uncategorised";
    by.set(k, [...(by.get(k) ?? []), p]);
  }
  return [...by.entries()].map(([name, g]) => {
    const pr = g.map(effective).filter((x): x is number => x !== null);
    const c = counts(g);
    return { name, count: g.length, inStock: c.inStock,
      outOfStock: c.outOfStock, preOrder: c.preOrder,
      min: pr.length ? Math.min(...pr) : null,
      max: pr.length ? Math.max(...pr) : null };
  }).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

const q = (xs: number[], f: number) => xs[Math.min(xs.length - 1,
  Math.floor(f * xs.length))] as number;

/** Up to four bands, edges at the quartiles of the current prices. */
export function bands(ps: Product[]): Band[] {
  const xs = ps.map(effective).filter((x): x is number => x !== null)
    .sort((a, b) => a - b);
  if (xs.length === 0) return [];
  const edges = [...new Set([xs[0] as number, q(xs, 0.25), q(xs, 0.5),
    q(xs, 0.75), xs[xs.length - 1] as number])];
  if (edges.length < 2) return [{ from: edges[0] as number,
    to: edges[0] as number, count: xs.length }];
  return edges.slice(0, -1).map((from, i) => {
    const to = edges[i + 1] as number;
    const last = i === edges.length - 2;
    return { from, to, count: xs.filter((x) => x >= from
      && (last ? x <= to : x < to)).length };
  });
}
