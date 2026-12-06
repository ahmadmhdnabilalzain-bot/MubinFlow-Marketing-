import { describe, expect, it } from 'vitest';
import { bloom, excess } from '../../../src/families/finish/bloom';
import { halation } from '../../../src/families/finish/halation';
import { finishExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';
import { resolveFinishProps } from '../../../src/finish';
import { at, clone, disc, env, mean, same } from './kit';

const W = 128;
type G = Record<string, unknown>;
const bl = (given: G = {}) =>
  resolveFinishProps(bloom, given) as never;
const ha = (given: G = {}) =>
  resolveFinishProps(halation, given) as never;

describe('bloom', () => {
  it('has no source below the threshold, a soft knee, then linear', () => {
    expect(excess(0.5, 0.8, 0.1)).toBe(0);
    expect(excess(0.95, 0.8, 0.1)).toBeCloseTo(0.15, 9);
    expect(excess(0.8, 0.8, 0.1)).toBeGreaterThan(0);
    expect(excess(0.8, 0.8, 0.1)).toBeLessThan(0.05);
  });

  it('spreads energy outside the bright disc, and not far beyond', () => {
    const src = disc(W, W, 10);
    const out = bloom.apply(clone(src), bl({ radius: 0.06 }), env(0, W, W));
    expect(at(out, W / 2 + 14, W / 2)).toBeGreaterThan(
      at(src, W / 2 + 14, W / 2) + 0.01);
    expect(at(out, 1, 1)).toBeCloseTo(at(src, 1, 1), 3);
    expect(mean(out)).toBeGreaterThan(mean(src));
  });

  it('adds nothing to a picture with nothing above the threshold', () => {
    const flatDim = disc(W, W, 10, 0.1, 0.5);
    expect(same(bloom.apply(clone(flatDim), bl(), env(0, W, W)), flatDim))
      .toBe(true);
  });

  it('leaves a spared band exactly as it was', () => {
    const src = disc(W, W, 10);
    const out = bloom.apply(clone(src), bl({ radius: 0.08, spareFrom: 0.4,
      spareTo: 0.6 }), env(0, W, W));
    for (let x = 0; x < W; x += 9) {
      expect(at(out, x, 64 + 5)).toBeCloseTo(at(src, x, 64 + 5), 6);
    }
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(finishExample(bloom)).ok).toBe(true);
  });
});

describe('halation', () => {
  it('puts more red than green or blue outside a white disc', () => {
    const src = disc(W, W, 10);
    const out = halation.apply(clone(src), ha({ radius: 0.04,
      strength: 0.4 }), env(0, W, W));
    const x = W / 2 + 13;
    const dr = at(out, x, W / 2, 0) - at(src, x, W / 2, 0);
    const dg = at(out, x, W / 2, 1) - at(src, x, W / 2, 1);
    const db = at(out, x, W / 2, 2) - at(src, x, W / 2, 2);
    expect(dr).toBeGreaterThan(0.01);
    expect(dr).toBeGreaterThan(dg * 2);
    expect(dg).toBeGreaterThanOrEqual(db);
  });

  it('does not wash over the bright disc itself', () => {
    const src = disc(W, W, 10, 0.02, 0.9);
    const out = halation.apply(clone(src), ha({ threshold: 0.8 }),
      env(0, W, W));
    expect(at(out, W / 2, W / 2, 0)).toBeLessThan(0.9 + 0.05);
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(finishExample(halation)).ok).toBe(true);
  });
});
