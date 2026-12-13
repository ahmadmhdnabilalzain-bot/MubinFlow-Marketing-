// Near-circle snap: fit a circle to a closed outline, and swap the
// outline for the circle when every sample sits within tolerance.
import { dist, type Pt, type Sub } from "./geometry";

export type Circle = { cx: number; cy: number; r: number };

function samples(s: Sub): Pt[] {
  const pts: Pt[] = [s.start];
  let from = s.start;
  for (const g of s.segs) {
    if (g.t === "C") {
      for (const u of [0.25, 0.5, 0.75]) pts.push(bezier(from, g, u));
    }
    pts.push(g.p);
    from = g.p;
  }
  return pts;
}

function bezier(a: Pt, g: { c1: Pt; c2: Pt; p: Pt }, u: number): Pt {
  const v = 1 - u;
  const w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
  const at = (k: "x" | "y") => w[0]! * a[k] + w[1]! * g.c1[k]
    + w[2]! * g.c2[k] + w[3]! * g.p[k];
  return { x: at("x"), y: at("y") };
}

// Kasa least-squares fit: solve for the centre in a 2x2 system.
export function fitCircle(pts: Pt[]): Circle | null {
  const n = pts.length;
  if (n < 4) return null;
  const mx = pts.reduce((a, p) => a + p.x, 0) / n;
  const my = pts.reduce((a, p) => a + p.y, 0) / n;
  let suu = 0, svv = 0, suv = 0, suuu = 0, svvv = 0, suvv = 0, svuu = 0;
  for (const p of pts) {
    const u = p.x - mx, v = p.y - my;
    suu += u * u; svv += v * v; suv += u * v;
    suuu += u * u * u; svvv += v * v * v;
    suvv += u * v * v; svuu += v * u * u;
  }
  const det = suu * svv - suv * suv;
  if (Math.abs(det) < 1e-9) return null;
  const a = (suuu + suvv) / 2, b = (svvv + svuu) / 2;
  const uc = (a * svv - b * suv) / det;
  const vc = (b * suu - a * suv) / det;
  const cx = mx + uc, cy = my + vc;
  const r = pts.reduce((t, p) => t + dist(p, { x: cx, y: cy }), 0) / n;
  return { cx, cy, r };
}

// Returns the circle if the outline is closed, goes all the way round,
// and no sample strays more than tol (a fraction of the radius).
export function asCircle(s: Sub, tol: number): Circle | null {
  if (!s.closed || s.segs.length < 3) return null;
  const pts = samples(s);
  const c = fitCircle(pts);
  if (!c || c.r <= 0) return null;
  const centre = { x: c.cx, y: c.cy };
  const worst = Math.max(...pts.map((p) => Math.abs(dist(p, centre) - c.r)));
  if (worst > tol * c.r) return null;
  return coversAround(pts, c) ? c : null;
}

// Every 45 degree sector holds a sample, so an arc is not mistaken
// for a whole circle.
function coversAround(pts: Pt[], c: Circle): boolean {
  const seen = new Set<number>();
  for (const p of pts) {
    const a = Math.atan2(p.y - c.cy, p.x - c.cx);
    seen.add(Math.floor(((a + Math.PI) / (2 * Math.PI)) * 8) % 8);
  }
  return seen.size === 8;
}
