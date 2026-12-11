// Path clean-up: straighten, merge, snap. Each step is small and exact
// about what it changed, so the report can say so.
import { dist, lineDist, type Pt, type Seg, type Sub } from "./geometry";

export type Tally = { straightened: number; merged: number; snapped: number };

// A cubic whose handles sit within tol of its chord is a line.
export function straighten(subs: Sub[], tol: number, t: Tally): Sub[] {
  return subs.map((s) => {
    let from = s.start;
    const segs = s.segs.map((g): Seg => {
      const a = from;
      from = g.p;
      if (g.t === "C" && lineDist(g.c1, a, g.p) <= tol
        && lineDist(g.c2, a, g.p) <= tol) {
        t.straightened++;
        return { t: "L", p: g.p };
      }
      return g;
    });
    return { ...s, segs };
  });
}

// Drop a node between two lines when it lies on the line past it.
export function mergeCollinear(subs: Sub[], tol: number, t: Tally): Sub[] {
  return subs.map((s) => {
    const segs: Seg[] = [];
    for (const g of s.segs) {
      const prev = segs[segs.length - 1];
      const back = segs.length > 1 ? segs[segs.length - 2]!.p : s.start;
      if (g.t === "L" && prev?.t === "L"
        && lineDist(prev.p, back, g.p) <= tol && dist(back, g.p) > 0) {
        segs[segs.length - 1] = g;
        t.merged++;
      } else segs.push(g);
    }
    return { ...s, segs };
  });
}

// Pull near-horizontal and near-vertical lines onto the axis. Nodes
// that one line says share a y (or an x) are grouped, then set to the
// group's mean, so a closed shape stays closed.
export function snapAxes(subs: Sub[], deg: number, t: Tally): Sub[] {
  const k = Math.tan((deg * Math.PI) / 180);
  return subs.map((s) => {
    const pts = [s.start, ...s.segs.map((g) => g.p)];
    const last = pts.length - 1;
    const id = (i: number) => (i === last && s.closed
      && dist(pts[i]!, s.start) < 1e-6 ? 0 : i);
    const gx = groups(pts.length), gy = groups(pts.length);
    s.segs.forEach((g, i) => {
      if (g.t !== "L") return;
      const a = pts[i]!, b = g.p;
      const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y);
      if (dy > 0 && dy <= k * dx) join(gy, id(i), id(i + 1));
      else if (dx > 0 && dx <= k * dy) join(gx, id(i), id(i + 1));
    });
    const x = means(pts.map((p) => p.x), gx);
    const y = means(pts.map((p) => p.y), gy);
    const at = (i: number): Pt => ({ x: x[id(i)]!, y: y[id(i)]! });
    t.snapped += pts.filter((p, i) => dist(p, at(i)) > 1e-9).length;
    return {
      ...s, start: at(0),
      segs: s.segs.map((g, i): Seg => g.t === "L"
        ? { t: "L", p: at(i + 1) } : { ...g, p: at(i + 1) }),
    };
  });
}

const groups = (n: number) => Array.from({ length: n }, (_, i) => i);
function root(g: number[], i: number): number {
  while (g[i] !== i) i = g[i]!;
  return i;
}
const join = (g: number[], a: number, b: number) => {
  g[root(g, a)] = root(g, b);
};
function means(v: number[], g: number[]): number[] {
  const sum = new Map<number, [number, number]>();
  v.forEach((c, i) => {
    const r = root(g, i), m = sum.get(r) ?? [0, 0];
    sum.set(r, [m[0] + c, m[1] + 1]);
  });
  return v.map((_, i) => {
    const m = sum.get(root(g, i))!;
    return m[0] / m[1];
  });
}

function cross(a: Pt, b: Pt, c: Pt, d: Pt): Pt | null {
  const r = { x: b.x - a.x, y: b.y - a.y };
  const s = { x: d.x - c.x, y: d.y - c.y };
  const den = r.x * s.y - r.y * s.x;
  if (Math.abs(den) < 1e-9) return null;
  const u = ((c.x - a.x) * s.y - (c.y - a.y) * s.x) / den;
  return { x: a.x + u * r.x, y: a.y + u * r.y };
}

// A tracer cuts a sharp corner into a short chamfer. Where a short
// line joins two longer ones, put the corner back where they meet.
export function sharpenCorners(subs: Sub[], maxLen: number, t: Tally): Sub[] {
  return subs.map((s) => {
    if (!s.closed || s.segs.some((g) => g.t !== "L")) return s;
    let pts = [s.start, ...s.segs.map((g) => g.p)];
    if (dist(pts[0]!, pts[pts.length - 1]!) < 1e-6) pts = pts.slice(0, -1);
    // Rotate the ring one step at a time and look at the first four.
    for (let tries = 0; tries < pts.length && pts.length > 4;) {
      const [a, b, c, d] = pts as [Pt, Pt, Pt, Pt];
      const short = dist(b, c);
      const hit = short <= maxLen && dist(a, b) > 2 * short
        && dist(c, d) > 2 * short ? cross(a, b, c, d) : null;
      if (hit && dist(hit, b) <= 2 * maxLen) {
        pts.splice(1, 2, hit);
        t.merged++;
        tries = 0;
      } else {
        pts.push(pts.shift()!);
        tries++;
      }
    }
    const [first, ...rest] = pts;
    return {
      ...s, start: first!, segs: [...rest, first!].map((p) => ({
        t: "L" as const, p })),
    };
  });
}
