// Edge seam check. For each map, compare the step across the wrap
// (last column to first, last row to first) with the usual step
// between neighbours inside the map. A tileable map steps across the
// wrap like anywhere else (ratio near 1); a map with a seam jumps.
export const SEAM_LIMIT = 2.4;
const WINDOW = 4;
// Flat or smooth maps: a step under one 8-bit level is not a seam.
const FLOOR = 1;

// data: typed array of samples, w by h by ch, max = 255 or 65535.
// The reference step is taken from the columns (rows) next to the
// edge, so a smooth map is compared with its own slope there.
export function seamScore(data, w, h, ch, max = 255) {
  const at = (x, y, c) => data[(y * w + x) * ch + c];
  const lv = max / 255;
  const m = Math.min(WINDOW, (Math.min(w, h) >> 1) - 1);
  const sum = { wx: 0, wy: 0, ix: 0, iy: 0 };
  for (let c = 0; c < ch; c++) {
    for (let y = 0; y < h; y++) {
      sum.wx += Math.abs(at(w - 1, y, c) - at(0, y, c));
      for (let k = 0; k < m; k++) {
        sum.ix += Math.abs(at(k + 1, y, c) - at(k, y, c))
          + Math.abs(at(w - 1 - k, y, c) - at(w - 2 - k, y, c));
      }
    }
    for (let x = 0; x < w; x++) {
      sum.wy += Math.abs(at(x, h - 1, c) - at(x, 0, c));
      for (let k = 0; k < m; k++) {
        sum.iy += Math.abs(at(x, k + 1, c) - at(x, k, c))
          + Math.abs(at(x, h - 1 - k, c) - at(x, h - 2 - k, c));
      }
    }
  }
  const wx = sum.wx / (h * ch) / lv;
  const wy = sum.wy / (w * ch) / lv;
  const ix = sum.ix / (h * ch * 2 * m) / lv;
  const iy = sum.iy / (w * ch * 2 * m) / lv;
  return {
    x: wx / Math.max(ix, FLOOR),
    y: wy / Math.max(iy, FLOOR),
    wrapX: wx, wrapY: wy, stepX: ix, stepY: iy,
  };
}

export const seamOk = (s) => s.x <= SEAM_LIMIT && s.y <= SEAM_LIMIT;
