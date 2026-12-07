import { describe, expect, it } from 'vitest';
import {
  bandCentre, bandProfile, lightSweep,
} from '../../../src/families/finish/light-sweep';
import {
  bandsOf, burstOf, glitch,
} from '../../../src/families/finish/glitch';
import { finishExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';
import { resolveFinishProps } from '../../../src/finish';
import { at, clone, env, flat, mean, same } from './kit';

const W = 120;
const H = 200;
const sw = (g: Record<string, unknown> = {}) => resolveFinishProps(lightSweep,
  { at: 10, duration: 16, ...g }) as never;
const gl = (g: Record<string, unknown> = {}) => resolveFinishProps(glitch,
  { at: 20, ...g }) as never;
const pic = () => {
  const img = flat(W, H, 0.3);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      for (let c = 0; c < 3; c++) {
        img.data[(y * W + x) * 4 + c] = 0.1 + 0.8 * (x / W)
          * (c === 0 ? 1 : 0.7 + 0.1 * c);
      }
    }
  }
  return img;
};

describe('light-sweep', () => {
  it('has a smooth profile and a centre that crosses the frame', () => {
    expect(bandProfile(0, 10)).toBe(1);
    expect(bandProfile(10, 10)).toBe(0);
    expect(bandProfile(5, 10)).toBeGreaterThan(0.4);
    expect(bandCentre(0, 100, 20)).toBe(-20);
    expect(bandCentre(1, 100, 20)).toBe(120);
  });

  it('leaves the frames outside its window exactly as they were', () => {
    for (const f of [0, 9, 27, 100]) {
      const src = pic();
      expect(same(lightSweep.apply(clone(src), sw(), env(f, W, H)), src))
        .toBe(true);
    }
  });

  it('only adds light, bounded, in the window', () => {
    const src = pic();
    const out = lightSweep.apply(clone(src), sw({ strength: 0.3 }),
      env(18, W, H));
    expect(mean(out)).toBeGreaterThan(mean(src));
    expect(mean(out)).toBeLessThan(mean(src) * 1.4);
    for (let k = 0; k < out.data.length; k++) {
      expect(out.data[k] as number).toBeGreaterThanOrEqual(
        (src.data[k] as number) - 1e-9);
    }
  });

  it('is gone before the hold: the last frame equals the first', () => {
    const src = pic();
    const a = lightSweep.apply(clone(src), sw(), env(10, W, H));
    const b = lightSweep.apply(clone(src), sw(), env(26, W, H));
    expect(mean(a)).toBeCloseTo(mean(src), 4);
    expect(mean(b)).toBeCloseTo(mean(src), 4);
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(finishExample(lightSweep)).ok).toBe(true);
  });
});

describe('glitch', () => {
  it('bursts only in its windows, at most twice', () => {
    const pr = gl({ frames: 4, repeat: 2, gap: 8 });
    const hit = Array.from({ length: 60 }, (_, f) => burstOf(pr, f))
      .map((k, f) => (k >= 0 ? f : -1)).filter((f) => f >= 0);
    expect(hit).toEqual([20, 21, 22, 23, 32, 33, 34, 35]);
    expect(burstOf(gl({ repeat: 1 }), 40)).toBe(-1);
  });

  it('leaves clean frames, and spared rows, exactly as they were', () => {
    const src = pic();
    const pr = gl({ bands: 12, spareTop: 0.3, spareBottom: 0.3 });
    expect(same(glitch.apply(clone(src), pr, env(5, W, H)), src)).toBe(true);
    const out = glitch.apply(clone(src), pr, env(21, W, H));
    expect(same(out, src)).toBe(false);
    for (const y of [0, 30, 59, 141, 170, 199]) {
      for (let x = 0; x < W; x += 7) {
        expect(at(out, x, y)).toBe(at(src, x, y));
      }
    }
  });

  it('is the same twice, and changes from frame to frame', () => {
    const pr = gl({ frames: 6 });
    const a = glitch.apply(pic(), pr, env(21, W, H));
    expect(same(a, glitch.apply(pic(), pr, env(21, W, H)))).toBe(true);
    expect(same(a, glitch.apply(pic(), pr, env(22, W, H)))).toBe(false);
  });

  it('never flashes: the frame mean moves by under 8 per cent', () => {
    const src = pic();
    for (let f = 20; f < 24; f++) {
      const out = glitch.apply(clone(src), gl({ bands: 12, shift: 0.08 }),
        env(f, W, H));
      expect(Math.abs(mean(out) - mean(src)) / mean(src)).toBeLessThan(0.08);
    }
  });

  it('keeps every band inside the picture and out of spared rows', () => {
    const pr = gl({ bands: 12, spareTop: 0.25, spareBottom: 0.25 });
    for (let f = 20; f < 24; f++) {
      for (const b of bandsOf(pr, W, H, f, 99)) {
        expect(b.y0).toBeGreaterThanOrEqual(0.25 * H - 1);
        expect(b.y1).toBeLessThanOrEqual(0.75 * H + 1);
      }
    }
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(finishExample(glitch)).ok).toBe(true);
  });
});
