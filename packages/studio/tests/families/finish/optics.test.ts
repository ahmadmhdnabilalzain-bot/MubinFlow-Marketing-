import { describe, expect, it } from 'vitest';
import { barrelRadius, optics } from '../../../src/families/finish/optics';
import { finishExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';
import { resolveFinishProps } from '../../../src/finish';
import { at, clone, env, flat, same } from './kit';

const op = (given: Record<string, unknown>) =>
  resolveFinishProps(optics, given) as never;
const W = 201;

/** A white vertical line, 3 px wide, at column x. */
function line(x: number) {
  const img = flat(W, 41, 0);
  for (let y = 0; y < 41; y++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let c = 0; c < 3; c++) {
        img.data[(y * W + x + dx) * 4 + c] = 1;
      }
    }
  }
  return img;
}

const peak = (i: ReturnType<typeof flat>, c: number) => {
  let best = 0; let bx = 0;
  for (let x = 0; x < W; x++) {
    const v = at(i, x, 20, c);
    if (v > best) { best = v; bx = x; }
  }
  return bx;
};

describe('optics', () => {
  it('keeps the corner on the corner and the centre where it is', () => {
    expect(barrelRadius(1, 0.04)).toBeCloseTo(1, 12);
    expect(barrelRadius(0, 0.04)).toBe(0);
    expect(barrelRadius(0.5, 0.04)).toBeLessThan(0.5);
  });

  it('is exact identity at zero, and leaves the centre alone', () => {
    const src = line(100);
    expect(same(optics.apply(clone(src), op({ aberration: 0,
      barrel: 0 }), env(0, W, 41)), src)).toBe(true);
    const out = optics.apply(clone(src), op({ aberration: 3,
      barrel: 0.03 }), env(0, W, 41));
    expect(Math.abs(peak(out, 0) - 100)).toBeLessThanOrEqual(1);
    expect(Math.abs(peak(out, 2) - 100)).toBeLessThanOrEqual(1);
  });

  it('puts red out and blue in near the edge, by about the offset', () => {
    const src = line(190);
    const out = optics.apply(clone(src), op({ aberration: 3,
      barrel: 0 }), env(0, W, 41));
    expect(peak(out, 0)).toBeGreaterThan(peak(out, 2));
    expect(peak(out, 0) - peak(out, 2)).toBeLessThanOrEqual(3);
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(finishExample(optics)).ok).toBe(true);
  });
});
