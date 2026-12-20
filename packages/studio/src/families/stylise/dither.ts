// Dither: the frame is cut to a few tones and the steps are broken up
// by a Bayer screen or by Atkinson error spread, as in early screens.
// Works on cells, so the grain can be chunky. A pure function of the
// frame (and of the frame number only when `boil` is on).
import { defineFinish } from '../../finish';
import { p } from '../../props';
import { hexLinear } from '../finish/kit';

interface Props {
  style: string;
  levels: number;
  cell: number;
  mode: string;
  ink: string;
  paper: string;
  boil: boolean;
  strength: number;
}

const fin = (v: number): number => (Number.isFinite(v) && v > 0 ? v : 0);

/** Bayer matrix of side n (2, 4 or 8), values 0 up to n*n - 1. */
export function bayer(n: number): number[][] {
  if (n <= 2) return [[0, 2], [3, 1]];
  const h = bayer(n / 2);
  const m = n / 2;
  return Array.from({ length: n }, (_, y) => Array.from({ length: n },
    (_x, x) => 4 * (h[y % m]?.[x % m] ?? 0)
      + (bayer(2)[Math.floor(y / m)]?.[Math.floor(x / m)] ?? 0)));
}

/** One plane (0 to 1) cut to `levels` tones by a Bayer screen. */
export function orderedPlane(
  plane: Float32Array, bw: number, bh: number, n: number, levels: number,
  shift: number,
): Float32Array {
  const mat = bayer(n);
  const out = new Float32Array(plane.length);
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const t = ((mat[(y + shift) % n]?.[(x + shift) % n] ?? 0) + 0.5)
        / (n * n);
      const s = Math.min(1, plane[y * bw + x] as number) * (levels - 1);
      const f = Math.floor(s);
      out[y * bw + x] = (f + (s - f > t ? 1 : 0)) / (levels - 1);
    }
  }
  return out;
}

const ATKINSON: readonly (readonly [number, number])[] = [[1, 0], [2, 0],
  [-1, 1], [0, 1], [1, 1], [0, 2]];

/** One plane cut to `levels` tones, the error spread (Atkinson). */
export function atkinsonPlane(
  plane: Float32Array, bw: number, bh: number, levels: number,
): Float32Array {
  const out = new Float32Array(plane);
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const old = out[y * bw + x] as number;
      const q = Math.round(Math.min(1, Math.max(0, old)) * (levels - 1))
        / (levels - 1);
      out[y * bw + x] = q;
      for (const [dx, dy] of ATKINSON) {
        if (x + dx >= 0 && x + dx < bw && y + dy < bh) {
          const j = (y + dy) * bw + x + dx;
          out[j] = (out[j] as number) + (old - q) / 8;
        }
      }
    }
  }
  return out;
}

/** Display-referred cell means, three planes (R, G, B) of bw by bh. */
export function cellPlanes(
  d: Float32Array, w: number, h: number, cell: number,
): { bw: number; bh: number; planes: Float32Array[] } {
  const bw = Math.ceil(w / cell);
  const bh = Math.ceil(h / cell);
  const planes = [0, 1, 2].map(() => new Float32Array(bw * bh));
  const cnt = new Float32Array(bw * bh);
  for (let y = 0; y < h; y++) {
    const row = Math.floor(y / cell) * bw;
    for (let x = 0, i = y * w * 4; x < w; x++, i += 4) {
      const b = row + Math.floor(x / cell);
      cnt[b] = (cnt[b] as number) + 1;
      for (let c = 0; c < 3; c++) {
        const pl = planes[c] as Float32Array;
        pl[b] = (pl[b] as number) + Math.sqrt(fin(d[i + c] as number));
      }
    }
  }
  for (const pl of planes) {
    for (let b = 0; b < pl.length; b++) {
      pl[b] = (pl[b] as number) / (cnt[b] as number);
    }
  }
  return { bw, bh, planes };
}

function cut(
  pl: Float32Array, bw: number, bh: number, pr: Props, frame: number,
): Float32Array {
  if (pr.style === 'atkinson') return atkinsonPlane(pl, bw, bh, pr.levels);
  const n = Number(pr.style.slice(5));
  return orderedPlane(pl, bw, bh, n, pr.levels, pr.boil ? frame : 0);
}

export const dither = defineFinish<Props>({
  meta: {
    id: 'dither',
    family: 'stylise',
    purpose: 'Cuts the frame to a few tones and breaks the steps up '
      + 'with a Bayer screen or Atkinson error spread: a chunky, '
      + 'early-screen look, in two inks or in colour.',
    notFor: 'Footage with fine gradients you must keep (skin, sky), '
      + 'or a cell of 1 px on a phone (it reads as noise).',
    example: { props: { style: 'bayer4', levels: 2, cell: 3,
      mode: 'duotone', ink: '#1b2a41', paper: '#f5f1e8',
      strength: 1 } },
  },
  props: [
    p.oneOf('style', 'Screen: three ordered sizes, or error spread.',
      ['bayer2', 'bayer4', 'bayer8', 'atkinson'], 'bayer4'),
    p.int('levels', 'Tones kept per channel, 2 to 8.',
      { min: 2, max: 8, def: 2 }),
    p.int('cell', 'Size of one dither cell in pixels at 1080 wide.',
      { min: 1, max: 12, def: 3 }),
    p.oneOf('mode', 'duotone: ink and paper only; colour: each '
      + 'channel dithered.', ['duotone', 'colour'], 'duotone'),
    p.color('ink', 'Dark colour of the duotone.', { def: '#1b2a41' }),
    p.color('paper', 'Light colour of the duotone.',
      { def: '#f5f1e8' }),
    p.bool('boil', 'Move the screen one step each frame, so the grain '
      + 'shimmers; off keeps it still.', { def: false }),
    p.num('strength', 'Share of the look over the picture; 0 leaves '
      + 'the frame exactly as it was.', { min: 0, max: 1, def: 1 }),
  ],
  apply(img, pr, env) {
    if (!(pr.strength > 0)) return img;
    const { width: w, height: h, data: d } = img;
    const cell = Math.max(1, Math.round(pr.cell * (w / 1080)));
    const { bw, planes } = cellPlanes(d, w, h, cell);
    const bh = Math.ceil(h / cell);
    const lum = planes[0]?.map((_, k) => 0.2126 * (planes[0]?.[k] ?? 0)
      + 0.7152 * (planes[1]?.[k] ?? 0) + 0.0722 * (planes[2]?.[k] ?? 0));
    const duo = pr.mode === 'duotone';
    const cutPl = (duo ? [lum as Float32Array] : planes)
      .map((pl) => cut(pl, bw, bh, pr, env.frame));
    const ink = hexLinear(pr.ink).map(Math.sqrt);
    const paper = hexLinear(pr.paper).map(Math.sqrt);
    for (let y = 0; y < h; y++) {
      const row = Math.floor(y / cell) * bw;
      for (let x = 0, i = y * w * 4; x < w; x++, i += 4) {
        const b = row + Math.floor(x / cell);
        for (let c = 0; c < 3; c++) {
          const q = (cutPl[duo ? 0 : c] as Float32Array)[b] as number;
          const v = duo ? (ink[c] as number)
            + ((paper[c] as number) - (ink[c] as number)) * q : q;
          d[i + c] = fin(d[i + c] as number) * (1 - pr.strength)
            + v * v * pr.strength;
        }
      }
    }
    return img;
  },
});
