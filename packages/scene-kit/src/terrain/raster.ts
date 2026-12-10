// Tiny 2D drawing on an RGBA raster: filled polygons and thick lines.
import type { Raster } from "./png";

export type RGB = [number, number, number];
export const newRaster = (w: number, h: number, c: RGB): Raster => {
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++)
    data.set([c[0], c[1], c[2], 255], i * 4);
  return { width: w, height: h, channels: 4, data };
};

function put(r: Raster, x: number, y: number, c: RGB) {
  if (x < 0 || y < 0 || x >= r.width || y >= r.height) return;
  r.data.set(c, (y * r.width + x) * 4);
}

/** Even-odd scanline fill of a pixel-space ring. */
export function fillPolygon(r: Raster, ring: [number, number][], c: RGB) {
  const ys = ring.map((p) => p[1]);
  const y0 = Math.max(0, Math.floor(Math.min(...ys)));
  const y1 = Math.min(r.height - 1, Math.ceil(Math.max(...ys)));
  for (let y = y0; y <= y1; y++) {
    const xs: number[] = [];
    for (let i = 0; i < ring.length; i++) {
      const [ax, ay] = ring[i]!, [bx, by] = ring[(i + 1) % ring.length]!;
      if ((ay <= y + 0.5) !== (by <= y + 0.5))
        xs.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.round(xs[k]!); x < Math.round(xs[k + 1]!); x++)
        put(r, x, y, c);
  }
}

export function drawLine(r: Raster, pts: [number, number][], width: number,
  c: RGB) {
  const rad = Math.max(0.5, width / 2);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i]!, [bx, by] = pts[i + 1]!;
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let s = 0; s <= n; s++) {
      const x = ax + ((bx - ax) * s) / n, y = ay + ((by - ay) * s) / n;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++)
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++)
          if (dx * dx + dy * dy <= rad * rad)
            put(r, Math.round(x + dx), Math.round(y + dy), c);
    }
  }
}
