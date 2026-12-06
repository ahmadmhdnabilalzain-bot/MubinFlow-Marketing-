// Shared by the moves of this family: the zoom that keeps a moved plate
// covering the frame, and the speed limits of the camera pack.
import { bezier, clamp, type Bezier } from '../../core';

/** The in-out curve of the pack: (0.45, 0, 0.55, 1). */
export const IN_OUT: Bezier = [0.45, 0, 0.55, 1];
/** An ease-out that starts gently and settles: (0.33, 0.1, 0.25, 1). */
export const OUT: Bezier = [0.33, 0.1, 0.25, 1];

export const CURVES = { 'ease-out': OUT, 'ease-in-out': IN_OUT } as const;
export type CurveName = keyof typeof CURVES;
export const CURVE_NAMES = Object.keys(CURVES) as CurveName[];

export const curveAt = (name: CurveName, t: number): number =>
  bezier(CURVES[name], clamp(t, 0, 1));

/** Largest slope of a curve over 0 to 1 (1 is a straight line). */
export function peakSlope(name: CurveName): number {
  let top = 0;
  for (let i = 0; i < 200; i++) {
    const a = curveAt(name, i / 200);
    const b = curveAt(name, (i + 1) / 200);
    top = Math.max(top, (b - a) * 200);
  }
  return top;
}

const rad = (deg: number): number => (deg * Math.PI) / 180;

/**
 * Camera zoom at which a plate on a track of the given depth still
 * covers a w by h frame when the camera sits at (x, y) pixels and
 * rolls by `roll` degrees. Exact: each frame corner is mapped back
 * into the plate (the page rotates, then scales by 1 + (zoom - 1) / d,
 * then shifts by -x / d, -y / d). Never below 1.
 */
export function zoomToCover(
  depth: number, roll: number, x: number, y: number, w: number, h: number,
): number {
  const c = Math.cos(rad(roll));
  const s = Math.sin(rad(roll));
  const hw = w / 2;
  const hh = h / 2;
  let k = 1;
  for (const [cx, cy] of [[hw, hh], [-hw, hh], [hw, -hh], [-hw, -hh]]) {
    const u = (c * (cx as number)) + (s * (cy as number));
    const v = (c * (cy as number)) - (s * (cx as number));
    k = Math.max(k, need(u, x / depth, hw), need(v, y / depth, hh));
  }
  return 1 + depth * (k - 1);
}

/** Scale needed on one axis: |u / k + a| <= half. */
function need(u: number, a: number, half: number): number {
  if (u === 0) return 1;
  const room = u > 0 ? half - a : half + a;
  if (room <= 0) return 1e6;
  return Math.abs(u) / room;
}
