// Fit, scale, offset and rotation: where a source of a given natural
// size lands on the canvas, and which source point sits under a pixel.
import type { Fit, Sizing } from "./types";

export type Size = { w: number; h: number };
/** Centre and size in canvas pixels, rotation in radians (clockwise,
 * y down), the same numbers the shader gets. */
export type Rect = { cx: number; cy: number; w: number; h: number;
  rot: number };

export const FITS: readonly Fit[] = ["cover", "contain", "fill", "none"];

export function placeRect(nat: Size, cv: Size, s: Sizing = {}): Rect {
  const k = s.scale ?? 1;
  const [ox, oy] = s.offset ?? [0, 0];
  const fit = s.fit ?? "cover";
  let w = cv.w, h = cv.h;
  if (fit !== "fill") {
    const f = fit === "cover" ? Math.max(cv.w / nat.w, cv.h / nat.h)
      : fit === "contain" ? Math.min(cv.w / nat.w, cv.h / nat.h) : 1;
    w = nat.w * f; h = nat.h * f;
  }
  return { cx: cv.w / 2 + ox * cv.w, cy: cv.h / 2 + oy * cv.h,
    w: w * k, h: h * k, rot: (s.rotation ?? 0) * Math.PI / 180 };
}

/** The source point (0 to 1, y down) under canvas pixel (x, y), or
 * null where the source does not reach. */
export function uvAt(r: Rect, x: number, y: number):
[number, number] | null {
  const dx = x - r.cx, dy = y - r.cy;
  const c = Math.cos(r.rot), s = Math.sin(r.rot);
  const u = (dx * c + dy * s) / r.w + 0.5;
  const v = (-dx * s + dy * c) / r.h + 0.5;
  return u < 0 || u > 1 || v < 0 || v > 1 ? null : [u, v];
}

/** A reason the sizing cannot be used, or null. */
export function sizingProblem(s: Sizing | undefined): string | null {
  if (!s) return null;
  if (s.fit !== undefined && !FITS.includes(s.fit))
    return `fit "${s.fit}" is not one of ${FITS.join(", ")}`;
  if (s.scale !== undefined && !(s.scale > 0 && s.scale <= 20))
    return `scale ${s.scale} is outside 0 (not included) to 20`;
  if (s.offset !== undefined && !(Array.isArray(s.offset)
    && s.offset.length === 2
    && s.offset.every((n) => Number.isFinite(n) && Math.abs(n) <= 5)))
    return "offset must be two numbers, each within 5 canvas sizes";
  if (s.rotation !== undefined && !Number.isFinite(s.rotation))
    return "rotation must be a number of degrees";
  return null;
}
