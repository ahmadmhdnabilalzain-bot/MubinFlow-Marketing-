// Where the camera stands at the end of a walk-in. The screen in the
// scene must land exactly where the product page draws the same
// picture, so the hand-over from 3D to page has no jump. Pure maths.

export type Vec3 = readonly [number, number, number];

export interface Surface {
  centre: Vec3;
  /** Unit vectors of the screen: along it, up it, and out of it. */
  right: Vec3; up: Vec3; normal: Vec3;
  width: number; height: number;
}
export interface Rect { x: number; y: number; w: number; h: number }
export interface Viewport { width: number; height: number }
export interface Pose { position: Vec3; target: Vec3; up: Vec3 }
/** How far in front of its resting place a screen is walked into. */
export const FORWARD = 1.42;

const add = (a: Vec3, b: Vec3, k: number): Vec3 =>
  [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: Vec3, b: Vec3): number =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: Vec3, b: Vec3): Vec3 => add(a, b, -1);
const unit = (a: Vec3): Vec3 => {
  const n = Math.hypot(...a);
  return [a[0] / n, a[1] / n, a[2] / n];
};
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const half = (fovDeg: number): number =>
  Math.tan((fovDeg * Math.PI) / 360);

/** The product page's picture: the window's width, its own shape. */
export function targetRect(viewWidth: number, aspect: number): Rect {
  return { x: 0, y: 0, w: viewWidth, h: viewWidth / aspect };
}

/** A part of a picture, as fractions of it, from its top left. */
export interface Crop { x: number; y: number; w: number; h: number }

/** The part a screen of `aspect` shows, never stretched: the close crop
 * named by `focus`, or, with none, all it can cover from the top left,
 * where a screen's reading starts (`object-fit: cover` at `0 0`). */
export function cropOf(imgW: number, imgH: number, aspect: number,
  focus: readonly [number, number, number] | null): Crop {
  // a close crop keeps its width: past the foot the last row repeats
  const w = focus ? Math.min(focus[2], 1) :
    Math.min(1, (aspect * imgH) / imgW);
  const h = (w * imgW) / (aspect * imgH);
  if (!focus) return { w, h, x: 0, y: 0 };
  return { w, h, x: Math.min(focus[0], 1 - w),
    y: h > 1 ? focus[1] : Math.min(focus[1], 1 - h) };
}

export function mixCrop(a: Crop, b: Crop, t: number): Crop {
  const m = (p: number, q: number) => p * (1 - t) + q * t;
  return { x: m(a.x, b.x), y: m(a.y, b.y), w: m(a.w, b.w),
    h: m(a.h, b.h) };
}

/** The camera, square to the screen, that draws it into `rect`. */
export function arrivalPose(s: Surface, rect: Rect, view: Viewport,
  fovDeg: number): Pose {
  const d = (s.height * view.height) / (2 * half(fovDeg) * rect.h);
  const worldPerPx = s.height / rect.h;
  const dx = rect.x + rect.w / 2 - view.width / 2;
  const dy = rect.y + rect.h / 2 - view.height / 2;
  const at = add(add(s.centre, s.right, -dx * worldPerPx),
    s.up, dy * worldPerPx);
  return { position: add(at, s.normal, d), target: at, up: s.up };
}

/** A world point on the window, in pixels from the top left. */
export function projectPoint(p: Vec3, pose: Pose, view: Viewport,
  fovDeg: number): [number, number] {
  const fwd = unit(sub(pose.target, pose.position));
  const right = unit(cross(fwd, pose.up)), up = cross(right, fwd);
  const rel = sub(p, pose.position), z = dot(rel, fwd);
  const k = view.height / (2 * half(fovDeg) * z);
  return [view.width / 2 + dot(rel, right) * k,
    view.height / 2 - dot(rel, up) * k];
}
