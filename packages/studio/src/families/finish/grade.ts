import { defineFinish } from '../../finish';
import { p } from '../../props';
import { clamp01, hexLinear, lum } from './kit';

interface Props {
  lift: number;
  gamma: number;
  gain: number;
  contrast: number;
  saturation: number;
  warmth: number;
  shadowTint: string;
  highlightTint: string;
  tintAmount: number;
  protect?: string;
  protectRange: number;
}

const N = 4096;
const smooth = (t: number): number => t * t * (3 - 2 * t);

/** One channel's curve, indexed by sqrt of the linear value so dark
 * tones keep their steps: gain, lift, gamma, then an S in encoded
 * space. `cast` is the channel's own gain from the warmth. */
export function curve(pr: Props, cast: number): Float32Array {
  const lut = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const v = (i / N) ** 2;
    let o = Math.max(0, v * pr.gain * cast + pr.lift);
    o = o ** (1 / pr.gamma);
    const e = clamp01(o) ** (1 / 2.2);
    const s = e + pr.contrast * (smooth(e) - e);
    lut[i] = o > 1 ? o : s ** 2.2;
  }
  return lut;
}

const look = (lut: Float32Array, v: number): number => {
  const f = Math.sqrt(Math.min(1, Math.max(0, v))) * N;
  const i = Math.min(N - 1, Math.floor(f));
  const t = f - i;
  return (lut[i] as number) * (1 - t) + (lut[i + 1] as number) * t;
};

export const grade = defineFinish<Props>({
  meta: {
    id: 'grade',
    family: 'finish',
    purpose: 'One colour decision for the whole piece: lift, gamma, '
      + 'gain, a gentle S-curve, saturation, warmth and a tint in the '
      + 'shadows and highlights. Can protect one brand colour.',
    notFor: 'Changing the grade during a title, crushing the blacks '
      + 'under text, or moving a logo colour off its sheet (name that '
      + 'colour in "protect").',
    example: { props: { warmth: 0.35, contrast: 0.35, saturation: 1.08,
      shadowTint: '#0b2a3a', highlightTint: '#ffd9a0', tintAmount: 0.1 } },
  },
  props: [
    p.num('lift', 'Added to the shadows, in linear light.',
      { min: -0.2, max: 0.2, def: 0 }),
    p.num('gamma', 'Mid-tone brightness: above 1 lightens.',
      { min: 0.6, max: 1.6, def: 1 }),
    p.num('gain', 'Multiplier on the highlights.',
      { min: 0.6, max: 1.4, def: 1 }),
    p.num('contrast', 'Strength of the S-curve, 0 to 1.',
      { min: 0, max: 1, def: 0.2 }),
    p.num('saturation', 'Colour strength: 1 leaves it.',
      { min: 0.6, max: 1.4, def: 1 }),
    p.num('warmth', 'Negative cools, positive warms.',
      { min: -1, max: 1, def: 0 }),
    p.color('shadowTint', 'Colour pushed into the shadows.',
      { def: '#000000' }),
    p.color('highlightTint', 'Colour pushed into the highlights.',
      { def: '#000000' }),
    p.num('tintAmount', 'How much of the two tints to add.',
      { min: 0, max: 0.3, def: 0 }),
    p.color('protect', 'A brand colour to leave as the sheet has it.',
      { optional: true }),
    p.num('protectRange', 'How far from that colour (0 to 1) it holds.',
      { min: 0.02, max: 0.5, def: 0.12 }),
  ],
  apply(img, pr) {
    const d = img.data;
    const k = pr.warmth * 0.12;
    const luts = [curve(pr, 1 + k), curve(pr, 1), curve(pr, 1 - k)];
    const sh = hexLinear(pr.shadowTint);
    const hi = hexLinear(pr.highlightTint);
    const keep = pr.protect ? hexLinear(pr.protect) : null;
    const r2 = pr.protectRange ** 2;
    for (let i = 0; i < d.length; i += 4) {
      const o = [d[i] as number, d[i + 1] as number, d[i + 2] as number];
      const y0 = lum(d, i);
      const q = [0, 1, 2].map((c) => look(luts[c] as Float32Array,
        o[c] as number));
      const y = 0.2126 * (q[0] as number) + 0.7152 * (q[1] as number)
        + 0.0722 * (q[2] as number);
      const w = 1 - smooth(clamp01(Math.sqrt(y)));
      for (let c = 0; c < 3; c++) {
        let v = y + ((q[c] as number) - y) * pr.saturation;
        v += pr.tintAmount * ((sh[c] as number) * w
          + (hi[c] as number) * (1 - w)) * (0.4 + y0);
        let a = Math.max(0, v);
        if (keep) {
          const dist = ((o[0] as number) - keep[0]) ** 2
            + ((o[1] as number) - keep[1]) ** 2
            + ((o[2] as number) - keep[2]) ** 2;
          if (dist < r2) a = a + (o[c] as number - a) * (1 - dist / r2);
        }
        d[i + c] = a;
      }
    }
    return img;
  },
});
