// Stand-in pictures for the texture tests: made here, never bought.
import { encodePng } from "../src/textures/png";
import { makeRaster, type Raster } from "../src/textures/raster";

/** A bricky pattern that does NOT tile: a ramp plus mortar lines. */
export function standIn(w: number, h = w, tilt = 120): Raster {
  const r = makeRaster(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const yy = y + 5, row = Math.floor(yy / (h / 8));
      const bx = (x + 5 + (row % 2) * (w / 16)) % (w / 4);
      const mortar = bx < 3 || yy % (h / 8) < 3;
      const grain = ((x * 7919 + y * 104729) ^ (x * y)) % 41;
      const base = (mortar ? 90 : 150) + grain;
      const i = (y * w + x) * 4;
      r.data[i] = base + (x / w) * tilt;
      r.data[i + 1] = base * 0.8 + (y / h) * tilt;
      r.data[i + 2] = base * 0.6;
      r.data[i + 3] = 255;
    }
  }
  return r;
}

export const standInPng = (w: number, h = w) => encodePng(standIn(w, h));
