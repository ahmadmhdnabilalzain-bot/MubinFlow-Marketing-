// Posterise: each channel is cut to a few flat tones, as in a screen
// print or a cel. A pure function of the frame.
import { defineFinish } from '../../finish';
import { p } from '../../props';

interface Props {
  levels: number;
  soft: number;
  mode: string;
  strength: number;
}

const fin = (v: number): number => (Number.isFinite(v) && v > 0 ? v : 0);

const step = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** A tone (0 to 1) cut to `levels` flat tones. `soft` 0 is a hard
 * step; towards 1 the step is rounded over that share of its width. */
export function cutTone(v: number, levels: number, soft: number): number {
  const s = Math.min(1, Math.max(0, v)) * (levels - 1);
  const f = Math.floor(s);
  const r = s - f;
  const half = Math.max(1e-6, soft / 2);
  const up = soft <= 0 ? (r >= 0.5 ? 1 : 0)
    : step((r - (0.5 - half)) / (2 * half));
  return Math.min(levels - 1, f + up) / (levels - 1);
}

export const posterise = defineFinish<Props>({
  meta: {
    id: 'posterise',
    family: 'stylise',
    purpose: 'Cuts the frame to a few flat tones: a screen-print or '
      + 'cel look with the colours kept, or in tone only.',
    notFor: 'Smooth gradients you want kept (a sunset sky bands into '
      + 'rings), or levels above 12 (it stops reading as a look).',
    example: { props: { levels: 5, soft: 0.1, mode: 'colour',
      strength: 1 } },
  },
  props: [
    p.int('levels', 'Flat tones kept, 2 to 12.',
      { min: 2, max: 12, def: 5 }),
    p.num('soft', 'Rounding of each step, 0 hard to 1 soft.',
      { min: 0, max: 1, def: 0.1 }),
    p.oneOf('mode', 'colour: every channel cut; tone: only the '
      + 'brightness is cut and the hue kept.', ['colour', 'tone'],
    'colour'),
    p.num('strength', 'Share of the look over the picture; 0 leaves '
      + 'the frame exactly as it was.', { min: 0, max: 1, def: 1 }),
  ],
  apply(img, pr) {
    if (!(pr.strength > 0)) return img;
    const { data: d } = img;
    for (let i = 0; i < d.length; i += 4) {
      const e = [0, 1, 2].map((c) => Math.sqrt(fin(d[i + c] as number)));
      const lum = 0.2126 * (e[0] as number) + 0.7152 * (e[1] as number)
        + 0.0722 * (e[2] as number);
      const gain = pr.mode === 'tone'
        ? cutTone(lum, pr.levels, pr.soft) / Math.max(lum, 1e-6) : 0;
      for (let c = 0; c < 3; c++) {
        const v = e[c] as number;
        const q = pr.mode === 'tone' ? Math.min(1, v * gain)
          : cutTone(v, pr.levels, pr.soft);
        d[i + c] = fin(d[i + c] as number) * (1 - pr.strength)
          + q * q * pr.strength;
      }
    }
    return img;
  },
});
