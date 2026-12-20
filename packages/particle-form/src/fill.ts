// Points for a silhouette: a share along its outline (so the edge
// reads), the rest spread evenly inside it (jittered grid, seeded).
// The four extreme vertices are always kept, so a fitted shape can
// never lose a descender, a tip or a tail.
import { boundsOf } from "./path";
import type { Box, Contour, Pt } from "./types";

export interface SampleOptions {
  count: number;
  edgeShare?: number | undefined;          // default 0.3
  seed?: number | undefined;               // default 1
  mode?: "fill" | "stroke" | undefined;    // default fill
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cross = (a: Pt, b: Pt, x: number, y: number) =>
  (b.x - a.x) * (y - a.y) - (x - a.x) * (b.y - a.y);

function winding(c: Contour, x: number, y: number): number {
  let w = 0;
  const p = c.pts;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[j]!, b = p[i]!;
    if (a.y <= y) { if (b.y > y && cross(a, b, x, y) > 0) w++; }
    else if (b.y <= y && cross(a, b, x, y) < 0) w--;
  }
  return w;
}

/** Inside by the nonzero rule over all contours (every run is closed). */
export function insideShape(cs: Contour[], x: number, y: number): boolean {
  let w = 0;
  for (const c of cs) w += winding(c, x, y);
  return w !== 0;
}

function segments(cs: Contour[]): [Pt, Pt][] {
  const out: [Pt, Pt][] = [];
  for (const c of cs) {
    const n = c.pts.length;
    const last = c.closed ? n : n - 1;
    for (let i = 0; i < last; i++) out.push([c.pts[i]!, c.pts[(i + 1) % n]!]);
  }
  return out;
}

/** `n` points spaced evenly by length along every run. */
export function alongOutline(cs: Contour[], n: number): Pt[] {
  const segs = segments(cs);
  const lens = segs.map(([a, b]) => Math.hypot(b.x - a.x, b.y - a.y));
  const total = lens.reduce((s, v) => s + v, 0);
  const out: Pt[] = [];
  let i = 0, before = 0;
  for (let k = 0; k < n && total > 0; k++) {
    const at = ((k + 0.5) / n) * total;
    while (i < segs.length - 1 && before + lens[i]! < at) before += lens[i++]!;
    const [a, b] = segs[i]!, f = lens[i]! ? (at - before) / lens[i]! : 0;
    out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
  }
  return out;
}

/** The vertices that touch the left, right, top and bottom of the shape. */
export function extremes(cs: Contour[]): Pt[] {
  const all = cs.flatMap((c) => c.pts);
  const pick = (f: (p: Pt) => number) =>
    all.reduce((m, p) => (f(p) < f(m) ? p : m));
  return [pick((p) => p.x), pick((p) => -p.x),
    pick((p) => p.y), pick((p) => -p.y)];
}

function grid(cs: Contour[], b: Box, cell: number,
  rnd: () => number): Pt[] {
  const out: Pt[] = [];
  for (let y = b.y0; y < b.y1; y += cell) {
    for (let x = b.x0; x < b.x1; x += cell) {
      const px = x + rnd() * cell, py = y + rnd() * cell;
      if (insideShape(cs, px, py)) out.push({ x: px, y: py });
    }
  }
  return out;
}

function inside(cs: Contour[], n: number, rnd: () => number): Pt[] {
  const b = boundsOf(cs), w = b.x1 - b.x0, h = b.y1 - b.y0;
  if (!(w > 0 && h > 0)) throw new Error("path has no area to fill");
  let cell = Math.sqrt((w * h) / (n * 2)), got: Pt[] = [], best: Pt[] = [];
  for (let k = 0; k < 14; k++) {
    got = grid(cs, b, cell, rnd);
    if (got.length >= n && (best.length < n || got.length < best.length)) {
      best = got;
    }
    if (got.length >= n && got.length <= n * 1.15) break;
    cell *= got.length ? Math.sqrt(got.length / n) * 0.97 : 0.3;
  }
  if (best.length === 0 && got.length === 0) {
    throw new Error("path has no area to fill; use stroke mode");
  }
  return trim(best.length ? best : got, n, cs, b, rnd);
}

function trim(pts: Pt[], n: number, cs: Contour[], b: Box,
  rnd: () => number): Pt[] {
  const out = pts.slice();
  for (let i = out.length - 1; i > 0 && out.length > n; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
    if (i >= n) out.pop();
  }
  let tries = n * 400;
  while (out.length < n && tries-- > 0) {
    const x = b.x0 + rnd() * (b.x1 - b.x0), y = b.y0 + rnd() * (b.y1 - b.y0);
    if (insideShape(cs, x, y)) out.push({ x, y });
  }
  return out.slice(0, n);
}

export function samplePoints(cs: Contour[], o: SampleOptions): Pt[] {
  const n = Math.floor(o.count);
  if (!(n >= 1)) throw new Error("count must be at least 1");
  const rnd = mulberry32(o.seed ?? 1);
  const keep = n >= 12 ? extremes(cs) : [];
  const rest = n - keep.length;
  const edge = o.mode === "stroke" ? rest
    : Math.round(rest * (o.edgeShare ?? 0.3));
  const fill = rest - edge;
  return [...keep, ...alongOutline(cs, edge),
    ...(fill > 0 ? inside(cs, fill, rnd) : [])];
}
