// Small pure helpers shared by the paper effects: shapes as point
// lists, mirroring for right-to-left, and keeping a moved piece inside
// its container.
import { clamp } from "../../interact/math";

export { clamp };
export interface Size { w: number; h: number }
export interface Pt { x: number; y: number }
export interface Rect { left: number; top: number; w: number; h: number }
export interface Pose { dx: number; dy: number; deg: number }

const r2 = (n: number): number => Math.round(n * 100) / 100;

/** Mirror points across the vertical middle of a `w` wide box. */
export const mirror = (pts: Pt[], w: number, rtl: boolean): Pt[] =>
  rtl ? pts.map((p) => ({ x: w - p.x, y: p.y })) : pts;

export const polygon = (pts: Pt[]): string =>
  `polygon(${pts.map((p) => `${r2(p.x)}px ${r2(p.y)}px`).join(", ")})`;

/** True when every point lies inside the box (with a tiny tolerance). */
export const within = (pts: Pt[], box: Size): boolean =>
  pts.every((p) => p.x >= -1e-6 && p.y >= -1e-6 &&
    p.x <= box.w + 1e-6 && p.y <= box.h + 1e-6);

/** Size of the box that holds a `w` by `h` rectangle turned by `deg`. */
export function rotatedBounds(s: Size, deg: number): Size {
  const a = Math.abs(deg) * Math.PI / 180;
  const c = Math.abs(Math.cos(a)), n = Math.abs(Math.sin(a));
  return { w: s.w * c + s.h * n, h: s.w * n + s.h * c };
}

/** Where a piece ends up: its box, turned about its centre, then moved. */
export function placed(piece: Rect, pose: Pose): Rect {
  const b = rotatedBounds({ w: piece.w, h: piece.h }, pose.deg);
  const cx = piece.left + piece.w / 2 + pose.dx;
  const cy = piece.top + piece.h / 2 + pose.dy;
  return { left: cx - b.w / 2, top: cy - b.h / 2, w: b.w, h: b.h };
}

export const inRect = (a: Rect, box: Rect): boolean =>
  a.left >= box.left - 1e-6 && a.top >= box.top - 1e-6 &&
  a.left + a.w <= box.left + box.w + 1e-6 &&
  a.top + a.h <= box.top + box.h + 1e-6;

/** Scale a pose back until the piece sits inside the container. A
 * piece that already overflows at rest is held still. */
export function confine(piece: Rect, pose: Pose, box: Rect): Pose {
  for (let k = 20; k >= 0; k--) {
    const s = k / 20;
    const p = { dx: pose.dx * s + 0, dy: pose.dy * s + 0,
      deg: pose.deg * s + 0 };
    if (inRect(placed(piece, p), box)) return p;
  }
  return { dx: 0, dy: 0, deg: 0 };
}

/** A small repeatable random source, so a torn edge is the same twice. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Is the element laid out right to left? */
export const isRtl = (el: Element): boolean =>
  getComputedStyle(el).direction === "rtl";
