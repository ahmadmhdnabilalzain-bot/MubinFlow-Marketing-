// The picture shown until the visitor allows the camera, and for ever
// if they do not: a made-up dusk skyline (no real landmark), drawn on
// the same grid. Deterministic, so a test can compare it byte for byte.
import type { Cells, GridSpec } from "./grid";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function noise(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function sky(t: number): [number, number, number] {
  const top: [number, number, number] = [14, 30, 64];
  const low: [number, number, number] = [238, 150, 84];
  const u = Math.min(1, t / 0.72);
  return [mix(top[0], low[0], u), mix(top[1], low[1], u),
    mix(top[2], low[2], u)];
}

export function stillCells(spec: GridSpec): Cells {
  const { cols, rows } = spec, out = new Uint8ClampedArray(cols * rows * 3);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = r / rows, k = (r * cols + c) * 3;
      let rgb = sky(t);
      const sun = Math.hypot((c / cols - 0.68) * 1.33, t - 0.5);
      if (sun < 0.13) rgb = [255, 222, 150];
      const tall = 0.1 + 0.4 * noise(Math.floor(c / 2), 7);
      if (t > 1 - tall) {
        const lit = noise(c, r) > 0.82;
        rgb = lit ? [250, 200, 110] : [10, 16, 34];
      }
      out[k] = rgb[0]; out[k + 1] = rgb[1]; out[k + 2] = rgb[2];
    }
  }
  return out;
}
