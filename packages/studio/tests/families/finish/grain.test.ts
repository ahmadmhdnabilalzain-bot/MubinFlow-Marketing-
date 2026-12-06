import { describe, expect, it } from 'vitest';
import { grain } from '../../../src/families/finish/grain';
import { finishExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';
import { resolveFinishProps } from '../../../src/finish';
import { clone, env, flat, mean, same } from './kit';

const pr = resolveFinishProps(grain, { amount: 0.04 }) as never;
const W = 96;
const grainOn = (frame: number, v = 0.2) =>
  grain.apply(flat(W, W, v), pr, env(frame, W, W));

function corr(a: Float32Array, b: Float32Array): number {
  let sa = 0; let sb = 0; let n = 0;
  for (let i = 0; i < a.length; i += 4) {
    sa += a[i] as number; sb += b[i] as number; n++;
  }
  const ma = sa / n; const mb = sb / n;
  let c = 0; let va = 0; let vb = 0;
  for (let i = 0; i < a.length; i += 4) {
    const x = (a[i] as number) - ma; const y = (b[i] as number) - mb;
    c += x * y; va += x * x; vb += y * y;
  }
  return c / Math.sqrt(va * vb);
}

describe('grain', () => {
  it('is the same twice for the same frame, new on the next', () => {
    expect(same(grainOn(5), grainOn(5))).toBe(true);
    expect(same(grainOn(5), grainOn(6))).toBe(false);
  });

  it('is uncorrelated from frame to frame (under 0.1)', () => {
    expect(Math.abs(corr(grainOn(5).data, grainOn(6).data)))
      .toBeLessThan(0.1);
  });

  it('keeps the mean within a level of 255 (in sRGB terms)', () => {
    const lin = (v: number) => (v <= 0.0031308 ? v * 12.92
      : 1.055 * v ** (1 / 2.4) - 0.055);
    for (const v of [0.05, 0.2, 0.5]) {
      const m = mean(grainOn(3, v));
      expect(Math.abs(lin(m) - lin(v)) * 255).toBeLessThan(1);
    }
  });

  it('does nothing at amount 0 and renew 2 holds a frame pair', () => {
    const base = flat(8, 8, 0.3);
    const out = grain.apply(clone(base), resolveFinishProps(grain,
      { amount: 0 }) as never, env(3));
    expect(same(out, base)).toBe(true);
    const two = resolveFinishProps(grain, { renew: 2 }) as never;
    const a = grain.apply(flat(16, 16, 0.2), two, env(4, 16, 16));
    const b = grain.apply(flat(16, 16, 0.2), two, env(5, 16, 16));
    expect(same(a, b)).toBe(true);
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(finishExample(grain)).ok).toBe(true);
  });
});
