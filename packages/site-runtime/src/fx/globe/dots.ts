// Dot data and its projection. Two layers, both from Natural Earth
// (public domain, licence in data/): land on a 2 degree grid for the
// world, and a fine grid inside the UAE for when the camera is close.
import { ortho, type View } from "./geo";
import uaeRaw from "./data/uae-map.json";
import worldRaw from "./data/world-dots.json";

interface DotFile { dots: number[]; licence: string }
const WORLD = worldRaw as DotFile;
const UAE = uaeRaw as DotFile & { outline: number[][];
  emirates: { id: string; rings: number[][] }[] };

export const DATA_LICENCE = WORLD.licence;
export const WORLD_DOT_COUNT = WORLD.dots.length / 2;
export const UAE_DOT_COUNT = UAE.dots.length / 2;
export const UAE_OUTLINE = UAE.outline;
export const EMIRATE_LINES = UAE.emirates;

export type Layer = "world" | "uae";
export const SPACING: Record<Layer, number> = { world: 2, uae: 0.08 };

/** Latitude, longitude of dot `i` of a layer, in degrees. */
export function dotAt(layer: Layer, i: number): [number, number] {
  const d = layer === "world" ? WORLD.dots : UAE.dots;
  const s = layer === "world" ? 10 : 100;
  return [(d[2 * i] as number) / s, (d[2 * i + 1] as number) / s];
}

const count = (layer: Layer): number =>
  layer === "world" ? WORLD_DOT_COUNT : UAE_DOT_COUNT;

/** Whether a layer is worth drawing at this size: its dots must sit
 * between `lo` and `hi` pixels apart (too tight is a smear, too wide
 * is a few lonely points). */
export function layerShows(layer: Layer, view: View, lo = 2.5, hi = 46):
  boolean {
  const gap = (view.k * SPACING[layer] * Math.PI) / 180;
  return gap >= lo && gap <= hi;
}

/** Screen x, y pairs of the dots on the near side of the globe that
 * fall inside the box (a margin of `pad` pixels kept). */
export function projectDots(
  layer: Layer, view: View, box: { w: number; h: number }, pad = 8,
): Float32Array {
  const out = new Float32Array(count(layer) * 2);
  let n = 0;
  for (let i = 0; i < count(layer); i++) {
    const [lat, lon] = dotAt(layer, i);
    const { p, z } = ortho(view, lat, lon);
    if (z <= 0.02 || p[0] < -pad || p[1] < -pad
      || p[0] > box.w + pad || p[1] > box.h + pad) continue;
    out[n++] = p[0];
    out[n++] = p[1];
  }
  return out.subarray(0, n);
}
