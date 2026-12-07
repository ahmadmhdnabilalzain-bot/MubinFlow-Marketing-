// The shape of a mask reveal as pure numbers: a function of progress,
// so a test can check the area against the curve with no browser.
import { ease, progress, type EaseName } from '../../core';

export type Shape = 'rounded' | 'circle' | 'slit';
export type Grow = 'point' | 'line' | 'edge';

export interface RevealIn {
  shape: Shape;
  grow: Grow;
  width: number;
  height: number;
  /** Where it opens from, as shares of the canvas. */
  ox: number;
  oy: number;
  rtl: boolean;
  /** Frame inside the opening, whole length `frames`. */
  frame: number;
  frames: number;
  inset: number;
  radius: number;
  feather: number;
  curve: EaseName;
}

export interface RevealState {
  shape: Shape;
  /** Rectangle edges in pixels (rounded and slit). */
  left: number;
  top: number;
  right: number;
  bottom: number;
  /** Corner radius, pixels. */
  radius: number;
  /** Circle: centre and radius in pixels. */
  cx: number;
  cy: number;
  r: number;
  feather: number;
  /** Eased progress of the whole move, 0 to 1. */
  k: number;
}

const THIN = 6;

/** Eased progress of the opening: quick out of the gate, long settle. */
export const opening = (
  frame: number, frames: number, curve: EaseName = 'emphasised',
): number => ease(curve, progress(frame, 0, frames));

/** Eased progress of each axis: a line opens wide, then tall. */
function axes(i: RevealIn, k: number): [number, number] {
  const p = progress(i.frame, 0, i.frames);
  if (i.grow === 'line') {
    return [ease(i.curve, Math.min(1, p / 0.55)),
      ease(i.curve, Math.max(0, (p - 0.4) / 0.6))];
  }
  if (i.grow === 'edge') return [k, 1];
  return [k, k];
}

/** Distance from (x, y) to the farthest corner of the canvas. */
export function coverRadius(
  x: number, y: number, w: number, h: number,
): number {
  return Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
}

function cornerRadius(i: RevealIn, k: number): number {
  return i.inset > 0 ? i.radius : i.radius * (1 - k) ** 2;
}

export function revealState(i: RevealIn): RevealState {
  const k = opening(i.frame, i.frames, i.curve);
  const [kx, ky] = axes(i, k);
  const ox = i.grow === 'edge' ? (i.rtl ? 1 : 0) : i.ox;
  const x0 = ox * i.width;
  const y0 = (i.grow === 'edge' ? 0.5 : i.oy) * i.height;
  const full = i.shape === 'slit';
  const kw = full ? 1 : kx;
  const half = i.grow === 'line' || full ? THIN / 2 : 0;
  const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
  return { shape: i.shape,
    left: lerp(full ? 0 : x0, i.inset, kw),
    right: lerp(full ? i.width : x0, i.width - i.inset, kw),
    top: lerp(y0 - half, i.inset, ky),
    bottom: lerp(y0 + half, i.height - i.inset, ky),
    radius: full ? 0 : cornerRadius(i, k),
    cx: x0, cy: y0, r: coverRadius(x0, y0, i.width, i.height) * k,
    feather: i.feather * i.height * 0.01, k };
}

/** Area of the open part as a share of the canvas, for tests. */
export function openShare(s: RevealState, w: number, h: number): number {
  if (s.shape === 'circle') {
    return Math.min(1, (Math.PI * s.r * s.r) / (w * h));
  }
  const bw = Math.max(0, s.right - s.left);
  const bh = Math.max(0, s.bottom - s.top);
  return (bw * bh) / (w * h);
}
