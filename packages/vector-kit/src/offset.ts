// Grow or shrink an outline by a distance. Own code on paper.js (MIT):
// every boundary edge becomes a capsule (the edge swept by a disc of the
// offset radius). Growing unites the shape with the capsules; shrinking
// takes them away. Round joins; no external offsetting library.
import { P, dataOf, pathOf, type Item } from "./paper";

export type OffsetOptions = {
  /** Largest gap in the same units between a curve and the straight
   *  pieces that stand in for it. Default 0.05. */
  tolerance?: number;
};

type Pt = { x: number; y: number };

function rings(item: Item, tol: number): Pt[][] {
  const copy = item.clone({ insert: false }) as Item;
  copy.flatten(tol);
  const list = copy instanceof P().CompoundPath
    ? (copy.children as paper.Path[]) : [copy as paper.Path];
  return list.map((p) => p.segments.map((s) =>
    ({ x: s.point.x, y: s.point.y })));
}

/** Convex outline of one edge swept by a disc of radius r. */
function capsule(a: Pt, b: Pt, r: number, tol: number): Pt[] {
  const base = Math.atan2(b.y - a.y, b.x - a.x);
  const step = 2 * Math.acos(Math.max(0, 1 - tol / r)) || Math.PI / 4;
  const n = Math.max(3, Math.ceil(Math.PI / Math.min(step, Math.PI / 3)));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = base - Math.PI / 2 + (Math.PI * i) / n;
    out.push({ x: b.x + r * Math.cos(t), y: b.y + r * Math.sin(t) });
  }
  for (let i = 0; i <= n; i++) {
    const t = base + Math.PI / 2 + (Math.PI * i) / n;
    out.push({ x: a.x + r * Math.cos(t), y: a.y + r * Math.sin(t) });
  }
  return out;
}

function polygon(pts: Pt[]): Item {
  const path = new (P().Path)({ insert: false });
  for (const p of pts) path.add(new (P().Point)(p.x, p.y));
  path.closed = true;
  return path;
}

/** Union of many shapes, pairwise as a balanced tree so the cost stays
 *  near n log n rather than growing with the size of the running total. */
function uniteAll(items: Item[]): Item {
  let list = items;
  while (list.length > 1) {
    const next: Item[] = [];
    for (let i = 0; i < list.length; i += 2) {
      const b = list[i + 1];
      next.push(b ? (list[i]!.unite(b, { insert: false }) as Item)
        : list[i]!);
    }
    list = next;
  }
  return list[0]!;
}

/** Grow the outline `d` by `units` on every edge, or shrink it if
 *  `units` is negative, and return the new path data. Holes move the
 *  other way, as they should: a grown letter has a smaller counter. */
export function offsetOutline(d: string, units: number,
  opts: OffsetOptions = {}): string {
  if (!Number.isFinite(units)) throw new Error("offset is not a number");
  if (units === 0) return d;
  const tol = opts.tolerance ?? 0.05, r = Math.abs(units);
  const shape = pathOf(d);
  const caps: Item[] = [];
  for (const ring of rings(shape, tol)) {
    for (let i = 0; i < ring.length; i++) {
      caps.push(polygon(capsule(ring[i]!, ring[(i + 1) % ring.length]!,
        r, tol)));
    }
  }
  if (!caps.length) return d;
  const swept = uniteAll(caps);
  const out = units > 0 ? shape.unite(swept, { insert: false })
    : shape.subtract(swept, { insert: false });
  return dataOf(out as Item);
}
