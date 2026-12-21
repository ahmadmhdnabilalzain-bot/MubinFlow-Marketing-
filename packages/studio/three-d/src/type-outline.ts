// Glyph contours into solids: which contours are outlines and which are
// holes (the counter of a D, the loop of an Arabic waw). A contour inside
// another that turns the opposite way is a hole in it; one that turns the
// same way is an overlapping solid and stands alone.
import type { P2 } from "./type-extrude";

/** An outline (turning anticlockwise) and its holes (clockwise). */
export interface Solid { outer: P2[]; holes: P2[][] }

export function area(c: P2[]): number {
  let a = 0;
  for (let i = 0; i < c.length; i++) {
    const p = c[i]!, q = c[(i + 1) % c.length]!;
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

function inside(p: P2, c: P2[]): boolean {
  let yes = false;
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
    const a = c[i]!, b = c[j]!;
    if ((a[1] > p[1]) !== (b[1] > p[1])
      && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) {
      yes = !yes;
    }
  }
  return yes;
}

interface Item { c: P2[]; a: number; hole: boolean; solid?: Solid }

export function shapesOf(contours: P2[][]): Solid[] {
  const items: Item[] = contours.map((c) => ({ c, a: area(c), hole: false }))
    .filter((i) => Math.abs(i.a) > 1e-9)
    .sort((p, q) => Math.abs(q.a) - Math.abs(p.a));
  const solids: Solid[] = [];
  items.forEach((it, n) => {
    let parent: Item | undefined;
    for (let k = n - 1; k >= 0 && !parent; k--) {
      if (inside(it.c[0]!, items[k]!.c)) parent = items[k];
    }
    if (parent && !parent.hole && Math.sign(parent.a) !== Math.sign(it.a)) {
      it.hole = true;
      // A hole turns clockwise.
      parent.solid!.holes.push(it.a < 0 ? it.c : [...it.c].reverse());
      return;
    }
    const outer = it.a > 0 ? it.c : [...it.c].reverse();
    it.solid = { outer, holes: [] };
    solids.push(it.solid);
  });
  return solids;
}
