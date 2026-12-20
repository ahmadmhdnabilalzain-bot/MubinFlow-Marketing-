// Warp field: where each output pixel of a text block reads from. The
// whole block is drawn once, as one run, then moved pixel by pixel, so
// an Arabic word keeps its joins: nothing here ever sees a letter.
export const KINDS = ['arc', 'wave', 'flag', 'bulge'] as const;
export type WarpKind = typeof KINDS[number];

export interface WarpSpec {
  kind: WarpKind;
  /** -1..1 for arc, wave and flag; -0.5..1.5 for bulge. 0 is flat. */
  amount: number;
  /** Text size in px: the reach of the movement scales with it. */
  size: number;
  /** Waves across the block (wave and flag). */
  cycles: number;
  /** Travel of the wave, in cycles; 0 holds it still. */
  phase: number;
  /** Block width and height in px. */
  w: number;
  h: number;
  /** Reading direction: a flag is pinned where reading starts. */
  rtl: boolean;
}

/** Share of the text size the vertical movement reaches at amount 1. */
const REACH = { arc: 0.7, wave: 0.35, flag: 0.45, bulge: 0 } as const;

/** Largest vertical movement in px, up or down, so the box can hold it. */
export function reachPx(
  kind: WarpKind, amount: number, size: number, blockH: number,
): number {
  if (kind === 'bulge') return Math.abs(amount) * blockH * 0.5;
  return Math.abs(amount) * size * REACH[kind];
}

const TAU = Math.PI * 2;

/** Where output pixel (x, y) reads from the flat block: [sx, sy]. */
export function sourceAt(s: WarpSpec, x: number, y: number): [number, number] {
  if (s.amount === 0) return [x, y];
  const u = (x + 0.5) / s.w;
  const lift = s.amount * s.size * REACH[s.kind === 'bulge' ? 'arc' : s.kind];
  if (s.kind === 'arc') {
    const k = 2 * u - 1;
    return [x, y + lift * (1 - k * k)];
  }
  if (s.kind === 'wave') {
    return [x, y - lift * Math.sin(TAU * (s.cycles * u - s.phase))];
  }
  if (s.kind === 'flag') {
    const ramp = s.rtl ? 1 - u : u;
    return [x, y - lift * ramp * Math.sin(TAU * (s.cycles * u - s.phase))];
  }
  return lens(s, x, y);
}

/** Bulge: a lens on the ellipse inscribed in the block. It maps the
 * ellipse onto itself (monotone in the radius), so nothing leaves it. */
function lens(s: WarpSpec, x: number, y: number): [number, number] {
  const cx = s.w / 2;
  const cy = s.h / 2;
  const nx = (x + 0.5 - cx) / cx;
  const ny = (y + 0.5 - cy) / cy;
  const r2 = nx * nx + ny * ny;
  if (r2 >= 1) return [x, y];
  const k = 1 / (1 + s.amount * (1 - r2));
  return [cx + (x + 0.5 - cx) * k - 0.5, cy + (y + 0.5 - cy) * k - 0.5];
}

/** Read RGBA from a straight-alpha buffer with bilinear weights taken
 * in premultiplied colour, so a soft edge does not darken. */
function bilinear(
  src: Uint8ClampedArray, w: number, h: number, sx: number, sy: number,
  out: Uint8ClampedArray, o: number,
): void {
  const x0 = Math.floor(sx);
  const y0 = Math.floor(sy);
  const fx = sx - x0;
  const fy = sy - y0;
  let r = 0, g = 0, b = 0, a = 0;
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 2; i++) {
      const xx = x0 + i;
      const yy = y0 + j;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const wt = (i ? fx : 1 - fx) * (j ? fy : 1 - fy);
      const q = (yy * w + xx) * 4;
      const al = (src[q + 3] as number) / 255;
      r += (src[q] as number) * al * wt;
      g += (src[q + 1] as number) * al * wt;
      b += (src[q + 2] as number) * al * wt;
      a += al * wt;
    }
  }
  if (a <= 0) return;
  out[o] = r / a;
  out[o + 1] = g / a;
  out[o + 2] = b / a;
  out[o + 3] = a * 255;
}

/** The warped copy of a w by h RGBA block. At amount 0 every pixel is
 * copied as it is, so the result equals the flat block exactly. */
export function warpPixels(
  src: Uint8ClampedArray, spec: WarpSpec,
): Uint8ClampedArray {
  const { w, h } = spec;
  const out = new Uint8ClampedArray(src.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [sx, sy] = sourceAt(spec, x, y);
      const o = (y * w + x) * 4;
      if (Number.isInteger(sx) && Number.isInteger(sy)) {
        if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
        const q = (sy * w + sx) * 4;
        out[o] = src[q] as number;
        out[o + 1] = src[q + 1] as number;
        out[o + 2] = src[q + 2] as number;
        out[o + 3] = src[q + 3] as number;
      } else {
        bilinear(src, w, h, sx, sy, out, o);
      }
    }
  }
  return out;
}
