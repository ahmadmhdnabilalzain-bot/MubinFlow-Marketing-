// One-bit pictures: reading a generated picture as ink and ground, and
// the pixel operations the symbol checks need. Pixels only, no model.
import { createCanvas, loadImage } from "@napi-rs/canvas";

export type Mask = { w: number; h: number; d: Uint8Array };

export class PictureRefused extends Error {
  constructor(readonly faults: string[]) {
    super(faults.join("; "));
  }
}

const lum = (r: number, g: number, b: number) =>
  0.2126 * r + 0.7152 * g + 0.0722 * b;

/** The ink of a one-colour picture on a plain light ground. A picture
 * with a second colour, shading or a busy ground is refused. */
export async function readMask(png: Buffer): Promise<Mask> {
  const img = await loadImage(png);
  const w = img.width, h = img.height;
  const x = createCanvas(w, h).getContext("2d");
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, w, h);
  x.drawImage(img, 0, 0);
  const px = x.getImageData(0, 0, w, h).data;
  const d = new Uint8Array(w * h);
  let border = 0, dirty = 0, mid = 0, ink = 0;
  const sum = [0, 0, 0], sq = [0, 0, 0];
  for (let i = 0; i < w * h; i++) {
    const [r, g, b] = [px[i * 4]!, px[i * 4 + 1]!, px[i * 4 + 2]!];
    const l = lum(r, g, b);
    const cx = i % w, cy = (i / w) | 0;
    if (cx < 4 || cy < 4 || cx >= w - 4 || cy >= h - 4) {
      border++;
      if (l < 225) dirty++;
    }
    if (l < 128) {
      d[i] = 1;
      ink++;
      [r, g, b].forEach((v, k) => { sum[k]! += v; sq[k]! += v * v; });
    }
    if (l > 60 && l < 200) mid++;
  }
  const spread = Math.max(...sum.map((s, k) =>
    Math.sqrt(Math.max(0, sq[k]! / (ink || 1) - (s / (ink || 1)) ** 2))));
  const faults: string[] = [];
  if (ink < w * h * 0.01) faults.push("no symbol: hardly any ink");
  if (dirty > border * 0.02) faults.push("the ground is not plain");
  if (mid > ink * 0.12) faults.push("shading or a gradient, not flat");
  if (spread > 40) faults.push("more than one colour");
  if (faults.length) throw new PictureRefused(faults);
  return { w, h, d };
}

export function toPng(m: Mask): Buffer {
  const c = createCanvas(m.w, m.h), x = c.getContext("2d");
  const out = x.createImageData(m.w, m.h);
  for (let i = 0; i < m.d.length; i++) {
    const v = m.d[i] ? 0 : 255;
    out.data.set([v, v, v, 255], i * 4);
  }
  x.putImageData(out, 0, 0);
  return c.toBuffer("image/png");
}

export type Part = { pixels: number[]; edge: boolean };

/** Connected areas of one value (4 neighbours). */
export function parts(m: Mask, value: 0 | 1): Part[] {
  const { w, d } = m, size = d.length;
  const seen = new Uint8Array(size), out: Part[] = [];
  const todo: number[] = [];
  // no list per pixel: this runs over millions of them
  const look = (n: number) => {
    if (n >= 0 && n < size && !seen[n] && d[n] === value) {
      seen[n] = 1;
      todo.push(n);
    }
  };
  for (let s = 0; s < size; s++) {
    if (seen[s] || d[s] !== value) continue;
    const part: Part = { pixels: [], edge: false };
    todo.push(s);
    seen[s] = 1;
    while (todo.length) {
      const i = todo.pop()!, x = i % w, y = (i / w) | 0;
      part.pixels.push(i);
      if (!x || !y || x === w - 1 || y === m.h - 1) part.edge = true;
      if (x > 0) look(i - 1);
      if (x < w - 1) look(i + 1);
      look(i - w);
      look(i + w);
    }
    out.push(part);
  }
  return out;
}

/** Specks are dropped and pinholes filled; both are counted. */
export function despeck(m: Mask): { mask: Mask; specks: number } {
  const d = m.d.slice();
  const total = m.d.reduce((n, v) => n + v, 0);
  let specks = 0;
  for (const value of [1, 0] as const) {
    for (const p of parts({ ...m, d }, value)) {
      if (p.pixels.length >= total * 0.005) continue;
      if (value === 0 && p.edge) continue;
      for (const i of p.pixels) d[i] = value ? 0 : 1;
      specks++;
    }
  }
  return { mask: { ...m, d }, specks };
}

/** Outer shapes and holes of the ink. */
export const counts = (m: Mask) => ({
  shapes: parts(m, 1).length,
  holes: parts(m, 0).filter((p) => !p.edge).length,
});

export function bounds(m: Mask) {
  const { w, d } = m;
  let x0 = w, y0 = m.h, x1 = 0, y1 = 0;
  for (let i = 0; i < d.length; i++) {
    if (!d[i]) continue;
    const x = i % w, y = (i / w) | 0;
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x >= x1) x1 = x + 1;
    if (y >= y1) y1 = y + 1;
  }
  return { x0, y0, w: x1 - x0, h: y1 - y0 };
}

/** Shared ink over all ink, of two masks of one size. */
export function overlapOf(a: Mask, b: Mask): number {
  let both = 0, any = 0;
  for (let i = 0; i < a.d.length; i++) {
    if (a.d[i] && b.d[i]) both++;
    if (a.d[i] || b.d[i]) any++;
  }
  return any ? both / any : 0;
}

export function mirrored(m: Mask): Mask {
  const b = bounds(m), d = new Uint8Array(m.d.length);
  const axis = 2 * b.x0 + b.w - 1;
  m.d.forEach((v, i) => {
    const x = axis - (i % m.w);
    if (v && x >= 0 && x < m.w) d[i - (i % m.w) + x] = 1;
  });
  return { ...m, d };
}

/** The share of the ink that is lost when anything thinner than
 * `width` pixels is worn away (erode, then dilate, by a disc). */
export function thinLoss(m: Mask, width: number): number {
  const r = width / 2;
  const inner = distances(m, 1).map((v) => (v > r ? 1 : 0));
  const back = distances({ ...m, d: Uint8Array.from(inner) }, 0);
  let ink = 0, lost = 0;
  m.d.forEach((v, i) => {
    if (!v) return;
    ink++;
    if (back[i]! > r + 1) lost++;
  });
  return ink ? lost / ink : 0;
}

// chamfer distance of each pixel of `of` to the nearest other pixel:
// one pass from the top left, one back from the bottom right
function distances(m: Mask, of: 0 | 1): Float64Array {
  const { w, h, d } = m, out = new Float64Array(d.length);
  for (let i = 0; i < d.length; i++) out[i] = d[i] === of ? 1e9 : 0;
  for (const way of [1, -1]) {
    const first = way > 0 ? 0 : out.length - 1;
    for (let i = first; i >= 0 && i < out.length; i += way) {
      let v = out[i]!;
      if (v === 0) continue;
      const x = (i % w) - way, y = ((i / w) | 0) - way;
      const row = y >= 0 && y < h;
      if (x >= 0 && x < w) v = Math.min(v, out[i - way]! + 1);
      if (row) {
        const up = i - way * w;
        v = Math.min(v, out[up]! + 1);
        if (x >= 0 && x < w) v = Math.min(v, out[up - way]! + 1.414);
        const other = (i % w) + way;
        if (other >= 0 && other < w) v = Math.min(v, out[up + way]! + 1.414);
      }
      out[i] = v;
    }
  }
  return out;
}

/** The ink's width along its middle: at every pixel whose largest
 * inscribed disc lies in no neighbour's. Crests of a pixel or two are
 * the jagged edge; parts that thin are the thickness check's. */
export function ridgeWidths(m: Mask): number[] {
  const far = distances(m, 1), out: number[] = [];
  const near: [number, number][] = [[1, 1], [m.w, 1], [m.w + 1, 1.414],
    [m.w - 1, 1.414]];
  for (let i = m.w; i < far.length - m.w; i++) {
    const v = far[i]!;
    if (v <= 2) continue;
    if (near.every(([s, c]) => far[i - s]! < v + c - 0.01
      && far[i + s]! < v + c - 0.01)) out.push(2 * v - 1);
  }
  return out;
}
