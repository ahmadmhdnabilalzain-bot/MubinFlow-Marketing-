// Feedback: each frame the last frame is zoomed, turned, drifted,
// dimmed and tinted, then the source and a pointer brush are added
// with a screen blend, so every value stays inside 0 to 1 whatever the
// settings (the loop cannot blow up). This file is the plain-code
// engine: the reference the tests hold the GPU engine to, and the
// fallback where WebGL2 is missing. rows run top first; segments are in
// uv with v up.
import { parseColour } from "@payroll/marketing-layer-stack";

export interface FeedbackParams {
  decay: number; zoom: number; rotate: number; driftX: number;
  driftY: number; shift: number; inject: number; base: number;
  colour: string; radius: number; strength: number;
}
export interface Segment { x0: number; y0: number; x1: number; y1: number }

export const FEEDBACK: FeedbackParams = { decay: 0.9, zoom: 1.01,
  rotate: 1.5, driftX: 0, driftY: 0, shift: 0, inject: 0.35, base: 0,
  colour: "#ffffff", radius: 0.05, strength: 1 };
/** Light trail: nothing from the source enters the loop, the picture
 * stays beneath, and what the pointer draws lingers and fades. */
export const LIGHT_TRAIL: FeedbackParams = { decay: 0.93, zoom: 1,
  rotate: 0, driftX: 0, driftY: 0, shift: 6, inject: 0, base: 1,
  colour: "#ffb347", radius: 0.025, strength: 1 };

export const MAX_SEGMENTS = 8;
const RANGE: Record<string, [number, number]> = { decay: [0, 0.995],
  zoom: [0.9, 1.1], rotate: [-10, 10], driftX: [-0.05, 0.05],
  driftY: [-0.05, 0.05], shift: [-30, 30], inject: [0, 1], base: [0, 1],
  radius: [0.005, 0.3], strength: [0, 1] };

/** Fills the defaults of a preset; names the first fault, or null. */
export function checkFeedback(p: FeedbackParams): string | null {
  for (const [k, [lo, hi]] of Object.entries(RANGE)) {
    const v = p[k as keyof FeedbackParams] as number;
    if (!Number.isFinite(v) || v < lo || v > hi)
      return `feedback ${k} ${v} is outside ${lo} to ${hi}`;
  }
  return parseColour(p.colour) ? null : "feedback colour is not hex";
}
export function checkSegments(s: readonly Segment[]): string | null {
  if (s.length > MAX_SEGMENTS) return `at most ${MAX_SEGMENTS} segments`;
  const ok = s.every((g) => [g.x0, g.y0, g.x1, g.y1]
    .every((n) => Number.isFinite(n)));
  return ok ? null : "a segment has a point that is not a number";
}

const clamp1 = (x: number) => Math.min(1, Math.max(0, x));

/** The hue turn about the grey axis, in degrees, on one colour. */
export function hueTurn(c: readonly number[], deg: number): number[] {
  const t = deg * Math.PI / 180, co = Math.cos(t), si = Math.sin(t);
  const k = 1 / Math.sqrt(3), dot = (c[0]! + c[1]! + c[2]!) * k;
  const cr = [k * (c[2]! - c[1]!), k * (c[0]! - c[2]!), k * (c[1]! - c[0]!)];
  return [0, 1, 2].map((i) => clamp1(c[i]! * co + cr[i]! * si
    + k * dot * (1 - co)));
}

export class FeedbackSim {
  s: Float32Array;
  constructor(readonly w: number, readonly h: number) {
    this.s = new Float32Array(w * h * 3);
  }
  reset(): void { this.s.fill(0); }

  private read(buf: Float32Array, u: number, v: number,
    out: number[]): void {
    out[0] = out[1] = out[2] = 0;
    if (u < 0 || u > 1 || v < 0 || v > 1) return;
    const x = u * this.w - 0.5, y = (1 - v) * this.h - 0.5;
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    for (const [dx, dy, wt] of [[0, 0, (1 - fx) * (1 - fy)],
      [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]] as
      [number, number, number][]) {
      const xi = Math.min(this.w - 1, Math.max(0, x0 + dx));
      const yi = Math.min(this.h - 1, Math.max(0, y0 + dy));
      const o = (yi * this.w + xi) * 3;
      for (let c = 0; c < 3; c++) out[c]! += buf[o + c]! * wt;
    }
  }

  /** One frame. src is w x h x 3 floats (or null). */
  step(src: Float32Array | null, segs: readonly Segment[],
    p: FeedbackParams): void {
    const { w, h } = this, a = w / h, prev = this.s.slice();
    const col = parseColour(p.colour) ?? [1, 1, 1, 1];
    const th = p.rotate * Math.PI / 180, tmp = [0, 0, 0];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w, v = 1 - (y + 0.5) / h;
      const dx = (u - 0.5) * a, dy = v - 0.5;
      const sx = (dx * Math.cos(th) + dy * Math.sin(th)) / p.zoom;
      const sy = (-dx * Math.sin(th) + dy * Math.cos(th)) / p.zoom;
      this.read(prev, sx / a + 0.5 - p.driftX, sy + 0.5 - p.driftY, tmp);
      const r = hueTurn(tmp.map((t) => t * p.decay), p.shift);
      const b = brushAt(u * a, v, segs, a, p);
      const o = (y * w + x) * 3;
      for (let c = 0; c < 3; c++) {
        const add = clamp1((src ? src[o + c]! * p.inject : 0)
          + col[c]! * b);
        this.s[o + c] = 1 - (1 - r[c]!) * (1 - add);
      }
    }
  }

  /** The shown frame, RGBA bytes: the loop, with the source beneath. */
  frame(src: Float32Array | null, p: FeedbackParams): Uint8ClampedArray {
    const out = new Uint8ClampedArray(this.w * this.h * 4);
    for (let i = 0; i < this.w * this.h; i++) {
      for (let c = 0; c < 3; c++) {
        const base = src ? src[i * 3 + c]! * p.base : 0;
        out[i * 4 + c] = Math.round((1 - (1 - base)
          * (1 - this.s[i * 3 + c]!)) * 255);
      }
      out[i * 4 + 3] = 255;
    }
    return out;
  }
}

/** Brush strength at a point (x in heights, y in heights, v up). */
function brushAt(x: number, y: number, segs: readonly Segment[],
  a: number, p: FeedbackParams): number {
  let b = 0;
  for (const g of segs) {
    const ax = g.x0 * a, ay = g.y0, bx = g.x1 * a, by = g.y1;
    const ex = bx - ax, ey = by - ay, len = ex * ex + ey * ey;
    const t = len > 0
      ? clamp1(((x - ax) * ex + (y - ay) * ey) / len) : 0;
    const d = Math.hypot(x - ax - ex * t, y - ay - ey * t);
    b += p.strength * Math.exp(-((d / p.radius) ** 2));
  }
  return clamp1(b);
}
