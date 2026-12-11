// One headless paper.js scope. Paper only does geometry here: its SVG
// export needs a DOM, so paths leave through `pathData`.
import paper from "paper";

let ready = false;

export function P(): typeof paper {
  if (!ready) {
    paper.setup(new paper.Size(1000, 1000));
    ready = true;
  }
  return paper;
}

export type Item = paper.Path | paper.CompoundPath;

export function pathOf(d: string): Item {
  const p = P();
  const item = new p.CompoundPath(d);
  return item.children.length === 1
    ? (item.firstChild as paper.Path).clone({ insert: false }) : item;
}

export function dataOf(item: Item): string {
  return item.pathData;
}

/** Polygon area and centroid of the flattened outline, holes signed. */
export function massOf(item: Item, tol = 0.25): { area: number;
  cx: number; cy: number } {
  const copy = item.clone({ insert: false }) as Item;
  copy.flatten(tol);
  const subs = copy instanceof P().CompoundPath
    ? (copy.children as paper.Path[]) : [copy as paper.Path];
  let a = 0, sx = 0, sy = 0;
  for (const s of subs) {
    const r = ring(s);
    a += r.a; sx += r.sx; sy += r.sy;
  }
  return a === 0 ? { area: 0, cx: 0, cy: 0 }
    : { area: Math.abs(a), cx: sx / (3 * a), cy: sy / (3 * a) };
}

function ring(p: paper.Path): { a: number; sx: number; sy: number } {
  let a = 0, sx = 0, sy = 0;
  const pts = p.segments.map((s) => s.point);
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[i]!, p1 = pts[(i + 1) % pts.length]!;
    const c = p0.x * p1.y - p1.x * p0.y;
    a += c / 2;
    sx += (p0.x + p1.x) * c / 2;
    sy += (p0.y + p1.y) * c / 2;
  }
  return { a, sx, sy };
}
