// The maths of a shape morph: two outlines become two contours of the
// same point count, matched at the start, and every frame is the mean
// of the two weighted by the eased progress. A pure function of its
// inputs and the frame, so the same input gives the same frames.
import { ease, progress, type EaseName } from '../../easing';
import {
  ellipse, mapCmds, parsePath, roundBox, type Box, type Cmd, type Pt,
} from '../graphics/pathkit';
import {
  contourOf, matchStart, resample, type Contour,
} from './resample';

export type ShapeKind = 'path' | 'circle' | 'box';

export interface ShapeSpec {
  kind: ShapeKind;
  path?: string | undefined;
}

/** The commands of a shape, fitted into the box with its shape kept. */
export function shapeCmds(s: ShapeSpec, b: Box): Cmd[] {
  if (s.kind === 'circle') return ellipse(b);
  if (s.kind === 'box') return roundBox(b, Math.min(b.w, b.h) * 0.14);
  return fit(parsePath(s.path ?? ''), b);
}

function fit(raw: readonly Cmd[], b: Box): Cmd[] {
  const xs = raw.flatMap((m) => m.v.filter((_, i) => i % 2 === 0));
  const ys = raw.flatMap((m) => m.v.filter((_, i) => i % 2 === 1));
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const k = Math.min(b.w / Math.max(x1 - x0, 1e-6),
    b.h / Math.max(y1 - y0, 1e-6));
  const ox = b.x + (b.w - (x1 - x0) * k) / 2;
  const oy = b.y + (b.h - (y1 - y0) * k) / 2;
  return mapCmds(raw, ([x, y]) => [ox + (x - x0) * k, oy + (y - y0) * k]);
}

export interface Pair { from: Contour; to: Contour }

/** Both shapes as contours of `points` points, matched at the start. */
export function pairOf(
  a: ShapeSpec, b: ShapeSpec, box: Box, points: number,
): Pair {
  const dOf = (s: ShapeSpec) => cmdsToD(shapeCmds(s, box));
  const from = resample(contourOf(dOf(a)), points);
  const to = matchStart(from, resample(contourOf(dOf(b)), points));
  return { from, to };
}

function cmdsToD(cmds: readonly Cmd[]): string {
  return cmds.map((m) => `${m.c}${m.v.join(' ')}`).join(' ');
}

/** Every point `t` of the way from one contour to the other. */
export function between(a: readonly Pt[], b: readonly Pt[], t: number): Pt[] {
  return a.map((p, i) => {
    const q = b[i] as Pt;
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] as Pt;
  });
}

/** Path text of a closed polyline, two decimals. */
export function polygonD(pts: readonly Pt[]): string {
  const r = (n: number) => Math.round(n * 100) / 100;
  return `${pts.map((p, i) => `${i ? 'L' : 'M'}${r(p[0])} ${r(p[1])}`)
    .join(' ')} Z`;
}

export interface Timing {
  delay: number;
  duration: number;
  ease: EaseName;
  /** there-and-back runs to the second shape, then returns. */
  back: boolean;
}

/** How far along the morph a frame is, 0 (first shape) to 1 (second). */
export function weightAt(tm: Timing, frame: number): number {
  const span = tm.back ? tm.duration * 2 : tm.duration;
  const t = progress(frame, tm.delay, span);
  const leg = tm.back ? (t <= 0.5 ? t * 2 : (1 - t) * 2) : t;
  return ease(tm.ease, Math.min(1, Math.max(0, leg)));
}

/** The contour for one frame. */
export function frameAt(pair: Pair, tm: Timing, frame: number): Pt[] {
  return between(pair.from, pair.to, weightAt(tm, frame));
}
