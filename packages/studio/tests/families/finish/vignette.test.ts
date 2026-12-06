import { describe, expect, it } from 'vitest';
import { vignette, vignetteGain } from '../../../src/families/finish/vignette';
import { finishExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';
import type { FinishImage } from '../../../src/finish';

const env = { frame: 0, fps: 30, seed: 1, canvas: { width: 9, height: 9,
  fps: 30, frames: 1 } };
const flat = (w: number, h: number, v = 0.8): FinishImage => ({ width: w,
  height: h, data: new Float32Array(w * h * 4).fill(v) });
const px = (i: FinishImage, x: number, y: number) =>
  (i.data[(y * i.width + x) * 4] as number);

describe('vignette', () => {
  const pr = { amount: 0.5, radius: 0.4, feather: 0.4 };

  it('leaves the centre and the inside of the radius alone', () => {
    expect(vignetteGain(pr, 0)).toBe(1);
    expect(vignetteGain(pr, 0.4)).toBe(1);
    const img = vignette.apply(flat(9, 9), pr, env);
    expect(px(img, 4, 4)).toBeCloseTo(0.8, 6);
  });

  it('darkens toward a corner by amount, smoothly and never below', () => {
    expect(vignetteGain(pr, 1)).toBeCloseTo(0.5, 9);
    let last = 1;
    for (let d = 0; d <= 1.001; d += 0.01) {
      const g = vignetteGain(pr, d);
      expect(g).toBeLessThanOrEqual(last + 1e-12);
      expect(g).toBeGreaterThanOrEqual(0.5 - 1e-12);
      last = g;
    }
    const img = vignette.apply(flat(9, 9), pr, env);
    expect(px(img, 0, 0)).toBeCloseTo(0.4, 5);
  });

  it('is symmetric, leaves alpha alone, and changes all three channels', () => {
    const img = vignette.apply(flat(9, 7), pr, env);
    expect(px(img, 1, 0)).toBeCloseTo(px(img, 7, 6), 6);
    expect(img.data[3]).toBeCloseTo(0.8, 6);
    expect(img.data[1]).toBeCloseTo(img.data[0] as number, 9);
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(finishExample(vignette)).ok).toBe(true);
  });
});
