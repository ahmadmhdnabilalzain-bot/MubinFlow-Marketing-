// Safe-zone framing: aim and distance solved from the bounds of the
// named subjects, for one camera direction at a time.
import type { Shot } from "./schema";

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** World points that enclose an object however it turns about y. */
export function boundPoints(shot: Shot, id: string): V3[] {
  const o = shot.objects.find((x) => x.id === id);
  if (!o) throw new Error(`frame: no object "${id}"`);
  const m = o.model;
  if (o.pour) {
    // A heap grows under the source: a low disc about its foot.
    const y = shot.surface?.y ?? 0, s = o.pour.source;
    return Array.from({ length: 16 }, (_, i): V3[] => [[s[0] + 9 *
      Math.cos(i * Math.PI / 8), y, s[2] + 9 * Math.sin(i * Math.PI / 8)],
    [s[0] + 6 * Math.cos(i * Math.PI / 8), y + 4, s[2] + 6 *
      Math.sin(i * Math.PI / 8)]]).flat();
  }
  const ring = (r: number, ys: number[]): V3[] => ys.flatMap((y) =>
    Array.from({ length: 16 }, (_, i): V3 => [r * Math.cos(i * Math.PI / 8),
      y, r * Math.sin(i * Math.PI / 8)]));
  let local: V3[];
  if (m.kind === "can") local = ring(m.radius, [-m.height / 2, m.height / 2]);
  else if (m.kind === "panel") {
    local = ring(Math.hypot(m.width / 2, m.depth / 2),
      [-m.height / 2, m.height / 2]);
  } else if (m.kind === "sphere") {
    local = ring(m.radius, [-m.radius, 0, m.radius]);
  } else if (m.kind === "box") {
    local = ring(Math.hypot(m.size[0], m.size[2]) / 2,
      [-m.size[1] / 2, m.size[1] / 2]);
  } else if (m.kind === "glb") {
    // Fitted to `size`, base on the floor: a ring that holds any turn.
    local = ring(m.size * Math.SQRT1_2, [0, m.size]);
  } else if (m.kind === "text") {
    // The font is not read here: a generous box for the line of type.
    const half = (m.text.length * m.size * 0.75) / 2;
    local = ring(Math.hypot(half, m.depth / 2), [0, m.size * 1.2]);
  } else local = ring(m.length / 2, [-m.length / 2, m.length / 2]);
  const at = o.position ?? o.scatter?.center ?? [0, 0, 0];
  return local.map((p): V3 => [p[0] + at[0], p[1] + at[1], p[2] + at[2]]);
}

export interface Basis { right: V3; up: V3; fwd: V3 }

export function basis(pos: V3, look: V3): Basis {
  const fwd = norm(sub(look, pos));
  const right = norm(cross(fwd, [0, 1, 0]));
  return { right, up: cross(right, fwd), fwd };
}

/** Normalised device coordinates (-1..1) of a point, y up. */
export function project(p: V3, pos: V3, look: V3, fovDeg: number,
  aspect: number): [number, number] {
  const b = basis(pos, look), v = sub(p, pos);
  const z = dot(v, b.fwd), t = Math.tan(fovDeg * Math.PI / 360);
  return [dot(v, b.right) / (z * t * aspect), dot(v, b.up) / (z * t)];
}

export interface Zone { top: number; right: number; bottom: number;
  left: number }

function extent(pts: V3[], pos: V3, look: V3, fov: number, aspect: number) {
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  for (const p of pts) {
    const [x, y] = project(p, pos, look, fov, aspect);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return { x0, x1, y0, y1 };
}

/** Camera position and aim for a direction `dir` (look to camera). */
export function solveFrame(pts: V3[], dir: V3, fill: number, zone: Zone,
  fov: number, aspect: number): { position: V3; lookAt: V3 } {
  const lo = [0, 1, 2].map((k) => Math.min(...pts.map((p) => p[k]!)));
  const hi = [0, 1, 2].map((k) => Math.max(...pts.map((p) => p[k]!)));
  let look = lo.map((v, k) => (v + hi[k]!) / 2) as V3;
  const d = norm(dir);
  const sw = 1 - zone.left - zone.right, sh = 1 - zone.top - zone.bottom;
  const cx = zone.left - zone.right, cy = zone.bottom - zone.top;
  let dist = 100;
  for (let it = 0; it < 4; it++) {
    let a = 1, b = 4000;
    for (let k = 0; k < 44; k++) {
      dist = (a + b) / 2;
      const pos = look.map((v, i) => v + d[i]! * dist) as V3;
      const e = extent(pts, pos, look, fov, aspect);
      const need = Math.max((e.x1 - e.x0) / 2 / sw, (e.y1 - e.y0) / 2 / sh);
      if (need > fill) a = dist; else b = dist;
    }
    const pos = look.map((v, i) => v + d[i]! * dist) as V3;
    const e = extent(pts, pos, look, fov, aspect), bs = basis(pos, look);
    const t = Math.tan(fov * Math.PI / 360);
    const ex = (e.x0 + e.x1) / 2 - cx, ey = (e.y0 + e.y1) / 2 - cy;
    look = look.map((v, i) => v + (bs.right[i]! * ex * aspect
      + bs.up[i]! * ey) * t * dist) as V3;
  }
  return { position: look.map((v, i) => v + d[i]! * dist) as V3,
    lookAt: look };
}
