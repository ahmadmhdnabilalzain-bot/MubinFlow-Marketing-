// Layers and the file around them.
import {
  assertRate,
} from "../../../tools/lib/frame-rate.mjs";
import { transform } from "./shapes";
import type { Layer, LayerTransform, Lottie, ShapeItem } from "./types";

export type LayerSpec = { name: string; shapes: ShapeItem[];
  ks?: Partial<LayerTransform>; from?: number; to?: number };

export type Canvas = { name: string; width: number; height: number;
  fps: number; frames: number };

export function shapeLayer(spec: LayerSpec, ind: number,
  c: Pick<Canvas, "frames">): Layer {
  return { ty: 4, nm: spec.name, ind, ip: spec.from ?? 0,
    op: spec.to ?? c.frames, st: 0, ddd: 0, sr: 1, ao: 0, bm: 0,
    ks: transform(spec.ks), shapes: spec.shapes };
}

/** The file. The first layer listed is drawn on top, as in Lottie. */
export function animation(c: Canvas, layers: LayerSpec[]): Lottie {
  if (!(c.frames >= 2) || !(c.fps > 0) || !Number.isFinite(c.frames)
    || !Number.isFinite(c.fps)) {
    throw new Error("An animation needs at least two frames and a frame rate");
  }
  assertRate("animation", c.fps);
  if (!(c.width > 0) || !(c.height > 0) || !Number.isFinite(c.width)
    || !Number.isFinite(c.height)) {
    throw new Error("An animation needs a size above zero in both ways");
  }
  return { v: "5.7.0", nm: c.name, fr: c.fps, ip: 0, op: c.frames,
    w: c.width, h: c.height, ddd: 0, assets: [],
    layers: layers.map((l, n) => shapeLayer(l, n + 1, c)) };
}

/** Compact JSON for shipping: no spaces. */
export function toJson(a: Lottie): string { return JSON.stringify(a); }

/** Size in bytes of the shipped file. */
export function weight(a: Lottie): number {
  return new TextEncoder().encode(toJson(a)).length;
}
