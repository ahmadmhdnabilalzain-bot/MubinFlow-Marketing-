// The frame of a portal and how it grows. Pure maths, no three.js:
// the same numbers feed the shader and the tests. All sizes are in
// clip space (the view is -1 to 1 on both axes); the corner radius is
// a fraction of the shorter side of the view, so a corner stays round
// on a wide screen and a tall one.
import { clamp, easeInOut, lerp } from "../../scenes/math";

export interface FrameSpec {
  cx: number; cy: number;       // centre, clip space
  hw: number; hh: number;       // half width and half height, clip space
  radius: number;               // corner radius, fraction of the short side
}
export interface TransitionOptions {
  // Resting size as a share of the view (0 to 1) on each axis.
  width?: number; height?: number;
  // How far from the middle the resting frame sits, clip space. It sits
  // at the inline end: right in left-to-right, left in right-to-left.
  offset?: number;
  radius?: number;              // resting corner radius, short-side share
  fillAt?: number;              // progress at which the view is covered
}
export const DEFAULTS = {
  width: 0.38, height: 0.62, offset: 0.5, radius: 0.07, fillAt: 0.85,
} as const;

const full = (o: TransitionOptions) => ({
  width: clamp(o.width ?? DEFAULTS.width, 0.1, 1),
  height: clamp(o.height ?? DEFAULTS.height, 0.1, 1),
  offset: clamp(o.offset ?? DEFAULTS.offset, 0, 0.8),
  radius: clamp(o.radius ?? DEFAULTS.radius, 0, 0.3),
  fillAt: clamp(o.fillAt ?? DEFAULTS.fillAt, 0.2, 1),
});

// Where the resting frame sits across the page. Mirrored for rtl.
export const restCentre = (rtl: boolean, o: TransitionOptions = {}):
  number => (rtl ? -1 : 1) * full(o).offset;

// Grows from the resting frame to one that covers the view, corners
// included, by `fillAt`; past that it stays covering. The corner
// radius is gone before the frame is full, so a covering frame has
// square corners.
export function frameAt(progress: number, rtl = false,
  o: TransitionOptions = {}): FrameSpec {
  const c = full(o);
  const t = clamp(Number.isFinite(progress) ? progress / c.fillAt : 0);
  const e = easeInOut(t);
  // Resting size is a share of the view on each axis. A little extra
  // so the covering frame is past the edge, never exactly on it.
  const cover = 1.02;
  return {
    cx: lerp(restCentre(rtl, o), 0, e), cy: 0,
    hw: lerp(c.width, cover, e), hh: lerp(c.height, cover, e),
    radius: c.radius * (1 - easeInOut(clamp(t / 0.8))),
  };
}

export const isFilled = (progress: number,
  o: TransitionOptions = {}): boolean => progress >= full(o).fillAt;

// Is a clip-space point inside the frame? The same signed-distance
// test the shader runs, so a test can place points without a GPU.
export function insideFrame(f: FrameSpec, x: number, y: number,
  aspect: number): boolean {
  const a = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  // Units where one clip unit of height is 1 and width is scaled by
  // the aspect; the view's short side is then 2 x min(aspect, 1).
  const px = (x - f.cx) * a, py = y - f.cy;
  const hw = f.hw * a, hh = f.hh;
  const r = Math.min(f.radius * 2 * Math.min(a, 1), hw, hh);
  const qx = Math.abs(px) - (hw - r), qy = Math.abs(py) - (hh - r);
  const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  return out + Math.min(Math.max(qx, qy), 0) - r <= 0;
}

// Scroll to portal progress for a tall section with a sticky child
// ("pin": the section's own travel) or a block that passes ("pass").
export function portalProgress(top: number, height: number,
  viewport: number, mode: "pin" | "pass" = "pin"): number {
  if (mode === "pass") {
    return clamp((viewport - top) / Math.max(1, viewport + height));
  }
  return clamp(-top / Math.max(1, height - viewport));
}
