// Halftone: the frame is printed as a screen of dots on paper, dot
// size following tone, on a grid turned by an angle. A pure function
// of the frame; the same numbers on every machine and frame.
import { defineFinish, type FinishImage } from '../../finish';
import { p } from '../../props';
import { clamp01, hexLinear } from '../finish/kit';

interface Props {
  cell: number;
  angle: number;
  mode: string;
  ink: string;
  paper: string;
  soft: number;
  strength: number;
}

/** Display-referred (square root of linear) means of blk-sized blocks. */
export interface BlockMap {
  bw: number;
  bh: number;
  blk: number;
  data: Float32Array;
}

const fin = (v: number): number => (Number.isFinite(v) && v > 0 ? v : 0);

export function blockMap(
  d: Float32Array, w: number, h: number, blk: number,
): BlockMap {
  const bw = Math.ceil(w / blk);
  const bh = Math.ceil(h / blk);
  const sum = new Float64Array(bw * bh * 3);
  const cnt = new Float64Array(bw * bh);
  for (let y = 0; y < h; y++) {
    const row = Math.floor(y / blk) * bw;
    for (let x = 0, i = y * w * 4; x < w; x++, i += 4) {
      const b = row + Math.floor(x / blk);
      cnt[b] = (cnt[b] as number) + 1;
      for (let c = 0; c < 3; c++) {
        sum[b * 3 + c] = (sum[b * 3 + c] as number)
          + Math.sqrt(fin(d[i + c] as number));
      }
    }
  }
  const data = new Float32Array(bw * bh * 3);
  for (let k = 0; k < data.length; k++) {
    data[k] = (sum[k] as number) / (cnt[Math.floor(k / 3)] as number);
  }
  return { bw, bh, blk, data };
}

/** Bilinear read of the block means at an image point, per channel. */
export function readMap(
  m: BlockMap, x: number, y: number, out: number[],
): void {
  const fx = Math.min(m.bw - 1, Math.max(0, x / m.blk - 0.5));
  const fy = Math.min(m.bh - 1, Math.max(0, y / m.blk - 0.5));
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const dx = x0 + 1 < m.bw ? 3 : 0;
  const dy = y0 + 1 < m.bh ? m.bw * 3 : 0;
  const tx = fx - x0;
  const ty = fy - y0;
  const k = (y0 * m.bw + x0) * 3;
  const q = m.data;
  for (let c = 0; c < 3; c++) {
    const top = (q[k + c] as number) * (1 - tx)
      + (q[k + dx + c] as number) * tx;
    const bot = (q[k + dy + c] as number) * (1 - tx)
      + (q[k + dy + dx + c] as number) * tx;
    out[c] = top * (1 - ty) + bot * ty;
  }
}

export const lumaOf = (r: number, g: number, b: number): number =>
  0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Dot radius for a cell of the given brightness (0 dark, 1 light):
 * none on white, reaching the corners (full cover) on black. */
export const dotRadius = (cell: number, light: number): number =>
  cell * 0.7071 * Math.sqrt(clamp01(1 - light));

/** Prints the dots into `img` (linear light), mixed by strength. */
function paint(
  img: FinishImage, pr: Props, m: BlockMap, cell: number,
): void {
  const { width: w, height: h, data: d } = img;
  const a = (pr.angle * Math.PI) / 180;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const ink = hexLinear(pr.ink);
  const paper = hexLinear(pr.paper);
  const aa = 0.75 + pr.soft * cell * 0.5;
  const t: number[] = [0, 0, 0];
  for (let y = 0; y < h; y++) {
    for (let x = 0, i = y * w * 4; x < w; x++, i += 4) {
      const u = x * ca + y * sa;
      const v = y * ca - x * sa;
      const cu = (Math.floor(u / cell) + 0.5) * cell;
      const cv = (Math.floor(v / cell) + 0.5) * cell;
      readMap(m, cu * ca - cv * sa, cu * sa + cv * ca, t);
      const r = dotRadius(cell,
        lumaOf(t[0] as number, t[1] as number, t[2] as number));
      const dist = Math.sqrt((u - cu) ** 2 + (v - cv) ** 2);
      const cov = clamp01((r - dist) / aa + 0.5);
      for (let c = 0; c < 3; c++) {
        const dot = pr.mode === 'colour'
          ? (t[c] as number) ** 2 : (ink[c] as number);
        const made = (paper[c] as number) * (1 - cov) + dot * cov;
        d[i + c] = fin(d[i + c] as number) * (1 - pr.strength)
          + made * pr.strength;
      }
    }
  }
}

export const halftone = defineFinish<Props>({
  meta: {
    id: 'halftone',
    family: 'stylise',
    purpose: 'Prints the frame as a screen of round dots on paper, '
      + 'bigger where the picture is darker: a newsprint or poster '
      + 'look that holds on moving footage.',
    notFor: 'Small text or fine detail in the footage (cells swallow '
      + 'it), or a cell below 6 px on a phone screen (it turns to '
      + 'grey).',
    example: { props: { cell: 14, angle: 45, mode: 'mono',
      ink: '#1b2a41', paper: '#f5f1e8', strength: 1 } },
  },
  props: [
    p.num('cell', 'Distance between dots in pixels at 1080 wide.',
      { min: 4, max: 48, def: 14 }),
    p.num('angle', 'Turn of the screen in degrees.',
      { min: 0, max: 90, def: 45 }),
    p.oneOf('mode', 'mono: ink dots on paper; colour: dots keep the '
      + 'colour of their cell.', ['mono', 'colour'], 'mono'),
    p.color('ink', 'Dot colour in mono mode.', { def: '#1b2a41' }),
    p.color('paper', 'Paper colour between the dots.',
      { def: '#f5f1e8' }),
    p.num('soft', 'Softness of the dot edge, 0 crisp to 1 soft.',
      { min: 0, max: 1, def: 0.1 }),
    p.num('strength', 'Share of the look over the picture; 0 leaves '
      + 'the frame exactly as it was.', { min: 0, max: 1, def: 1 }),
  ],
  apply(img, pr) {
    if (!(pr.strength > 0)) return img;
    const cell = Math.max(2, pr.cell * (img.width / 1080));
    const blk = Math.max(1, Math.floor(cell / 2));
    paint(img, pr, blockMap(img.data, img.width, img.height, blk), cell);
    return img;
  },
});
