// The links of a flow diagram and when each thing shows. A link is a
// straight run from the facing sides of two neighbouring boxes, so it
// lies in the gap and never over a label. Dots travel along a link
// only once it is drawn. Pure numbers; index.ts draws them.
import { ease, progress } from '../../easing';
import type { Rect } from './layout';

export type Pt = readonly [number, number];

const same = (a: number, b: number): boolean => Math.abs(a - b) < 0.5;

/** The run from box a to the next box b: the middle of the facing
 * sides. Throws if the boxes are not side by side or one over the
 * other, which the snake layout never produces. */
export function route(a: Rect, b: Rect): Pt[] {
  const [ax, ay] = [a.x + a.w / 2, a.y + a.h / 2];
  const [bx, by] = [b.x + b.w / 2, b.y + b.h / 2];
  if (same(ay, by)) {
    return bx > ax ? [[a.x + a.w, ay], [b.x, by]]
      : [[a.x, ay], [b.x + b.w, by]];
  }
  if (same(ax, bx)) {
    return by > ay ? [[ax, a.y + a.h], [bx, b.y]]
      : [[ax, a.y], [bx, b.y + b.h]];
  }
  throw new Error('a link joins boxes in one row or one column only');
}

const dist = (a: Pt, b: Pt): number => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function lengthOf(pts: readonly Pt[]): number {
  let sum = 0;
  for (let i = 1; i < pts.length; i++) {
    sum += dist(pts[i - 1] as Pt, pts[i] as Pt);
  }
  return sum;
}

/** The point a share t (0..1) of the way along. */
export function pointAt(pts: readonly Pt[], t: number): Pt {
  let left = Math.min(1, Math.max(0, t)) * lengthOf(pts);
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1] as Pt, pts[i] as Pt];
    const d = dist(a, b);
    if (left <= d || i === pts.length - 1) {
      const s = d === 0 ? 0 : Math.min(1, left / d);
      return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
    }
    left -= d;
  }
  return pts[0] as Pt;
}

/** The first share t of the run, as a path string. */
export function dOf(pts: readonly Pt[], t: number): string {
  const end = pointAt(pts, t);
  return `M${pts[0]?.[0]} ${pts[0]?.[1]} L${end[0]} ${end[1]}`;
}

/** Arrow head at the end of the run: tip on the end point. */
export function headD(pts: readonly Pt[], size: number): string {
  const a = pts[pts.length - 2] as Pt;
  const b = pts[pts.length - 1] as Pt;
  const d = dist(a, b) || 1;
  const [ux, uy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const [bx, by] = [b[0] - ux * size, b[1] - uy * size];
  const [nx, ny] = [-uy * size * 0.55, ux * size * 0.55];
  return `M${b[0]} ${b[1]} L${bx + nx} ${by + ny} L${bx - nx} ${by - ny} Z`;
}

/** True when the run enters the inside of the rectangle (touching its
 * border, as at the two ends of a link, is not entering). Runs are
 * straight and level or upright. */
export function enters(pts: readonly Pt[], r: Rect): boolean {
  const e = 0.5;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1] as Pt, pts[i] as Pt];
    const x0 = Math.min(a[0], b[0]);
    const x1 = Math.max(a[0], b[0]);
    const y0 = Math.min(a[1], b[1]);
    const y1 = Math.max(a[1], b[1]);
    if (x1 > r.x + e && x0 < r.x + r.w - e
      && y1 > r.y + e && y0 < r.y + r.h - e) return true;
  }
  return false;
}

export interface Timing {
  /** Frames before the first box shows. */
  delay: number;
  /** Frames from one box showing to the next. */
  stepFrames: number;
  /** Frames of a link's dots to cross it once. */
  dotFrames: number;
}

/** Frames a box takes to come in; the link out of it draws after. */
export const POP = 8;

export const nodeStart = (t: Timing, i: number): number =>
  t.delay + i * t.stepFrames;

/** 0 to 1: box i coming in. */
export const nodeIn = (t: Timing, i: number, frame: number): number =>
  ease('expoOut', progress(frame, nodeStart(t, i), POP));

/** 0 to 1: the link from box i to box i + 1 being drawn. It starts
 * once box i is in and is done as box i + 1 starts. */
export const edgeDraw = (t: Timing, i: number, frame: number): number =>
  ease('standard', progress(frame, nodeStart(t, i) + POP,
    t.stepFrames - POP));

/** Frame the whole diagram is drawn: the last box in. */
export const endOf = (t: Timing, n: number): number =>
  nodeStart(t, n - 1) + POP;

/** Position of dot j of m on the link out of box i: a share along the
 * link, or null while the link is not yet drawn. */
export function dotAt(
  t: Timing, i: number, j: number, m: number, frame: number,
): number | null {
  const done = nodeStart(t, i + 1);
  if (frame < done) return null;
  const u = ((frame - done) / t.dotFrames + j / m) % 1;
  return u;
}
