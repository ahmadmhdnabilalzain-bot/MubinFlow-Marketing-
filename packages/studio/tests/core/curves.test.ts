import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  CARBON, CARBON_DURATIONS_MS, EASE_PRESETS, bezier, cubicBezier, ease,
  isMonotone, linearThrough, msToFrames, peakOf, steps,
} from '../../src/core/curves';
import * as old from '../../src/easing';
import golden from './golden/curves.json';

describe('presets', () => {
  it('are the same objects as src/easing.ts', () => {
    expect(EASE_PRESETS).toBe(old.EASE_PRESETS);
    expect(bezier).toBe(old.bezier);
  });

  it('match the stored golden table at 12 frames', () => {
    for (const [name, row] of Object.entries(golden)) {
      const got = row.map((_, f) => ease(name as old.EaseName, f / 12));
      got.forEach((v, f) => expect(v).toBeCloseTo(row[f] as number, 5));
    }
  });
});

describe('published sets', () => {
  it('hold the values of the Carbon package', () => {
    expect(CARBON.productive.standard).toEqual([0.2, 0, 0.38, 0.9]);
    expect(CARBON.productive.entrance).toEqual([0, 0, 0.38, 0.9]);
    expect(CARBON.productive.exit).toEqual([0.2, 0, 1, 0.9]);
    expect(CARBON.expressive.standard).toEqual([0.4, 0.14, 0.3, 1]);
    expect(CARBON.expressive.entrance).toEqual([0, 0, 0.3, 1]);
    expect(CARBON.expressive.exit).toEqual([0.4, 0.14, 1, 1]);
  });

  it('keep their ends exact and stay monotone', () => {
    for (const set of Object.values(CARBON)) {
      for (const c of Object.values(set)) {
        expect(bezier(c, 0)).toBe(0);
        expect(bezier(c, 1)).toBe(1);
        expect(isMonotone((p) => bezier(c, p))).toBe(true);
      }
    }
  });

  it('turn duration tokens into frames', () => {
    expect(msToFrames(CARBON_DURATIONS_MS['fast-01'])).toBe(2);
    expect(msToFrames(CARBON_DURATIONS_MS['moderate-01'])).toBe(5);
    expect(msToFrames(CARBON_DURATIONS_MS['slow-01'])).toBe(12);
  });
});

describe('cubicBezier', () => {
  it('refuses x outside 0..1 and non-numbers', () => {
    expect(() => cubicBezier(-0.1, 0, 0.5, 1)).toThrow(RangeError);
    expect(() => cubicBezier(0.1, 0, 1.2, 1)).toThrow(RangeError);
    expect(() => cubicBezier(NaN, 0, 0.5, 1)).toThrow(RangeError);
    expect(cubicBezier(0.1, -2, 0.9, 3)).toEqual([0.1, -2, 0.9, 3]);
  });

  it('is exact at both ends and clamps outside', () => {
    fc.assert(fc.property(
      fc.double({ min: 0, max: 1, noNaN: true }),
      fc.double({ min: -2, max: 3, noNaN: true }),
      fc.double({ min: 0, max: 1, noNaN: true }),
      fc.double({ min: -2, max: 3, noNaN: true }),
      (a, b, c, d) => {
        const k = cubicBezier(a, b, c, d);
        return bezier(k, 0) === 0 && bezier(k, 1) === 1
          && bezier(k, -5) === 0 && bezier(k, 7) === 1;
      }));
  });

  it('is monotone when y stays within 0..1', () => {
    fc.assert(fc.property(
      fc.double({ min: 0, max: 1, noNaN: true }),
      fc.double({ min: 0, max: 1, noNaN: true }),
      fc.double({ min: 0, max: 1, noNaN: true }),
      fc.double({ min: 0, max: 1, noNaN: true }),
      (a, b, c, d) => isMonotone((p) => bezier(cubicBezier(a, b, c, d), p))));
  });

  it('shows overshoot as a peak above 1', () => {
    expect(peakOf((p) => ease('backOut', p))).toBeGreaterThan(1.08);
  });
});

describe('linearThrough', () => {
  const f = linearThrough([[0, 0], [0.5, 1], [1, 0.5]]);
  it('passes through its points and between them', () => {
    expect(f(0)).toBe(0);
    expect(f(0.5)).toBe(1);
    expect(f(1)).toBe(0.5);
    expect(f(0.25)).toBeCloseTo(0.5);
    expect(f(0.75)).toBeCloseTo(0.75);
    expect(f(-1)).toBe(0);
    expect(f(2)).toBe(0.5);
  });
  it('refuses bad points', () => {
    expect(() => linearThrough([[0, 0]])).toThrow(RangeError);
    expect(() => linearThrough([[0.1, 0], [1, 1]])).toThrow(RangeError);
    expect(() => linearThrough([[0, 0], [0.5, 1], [0.5, 2], [1, 1]]))
      .toThrow(RangeError);
  });
});

describe('steps', () => {
  it('follows the four jump rules', () => {
    expect([0, 0.24, 0.26, 0.99, 1].map(steps(4)))
      .toEqual([0, 0, 0.25, 0.75, 1]);
    expect([0, 0.24, 0.26, 0.99, 1].map(steps(4, 'start')))
      .toEqual([0.25, 0.25, 0.5, 1, 1]);
    expect([0, 0.5, 0.99, 1].map(steps(2, 'both')))
      .toEqual([1 / 3, 2 / 3, 2 / 3, 1]);
    expect([0, 0.5, 0.99, 1].map(steps(3, 'none')))
      .toEqual([0, 0.5, 1, 1]);
  });
  it('is monotone and ends at 1', () => {
    fc.assert(fc.property(fc.integer({ min: 2, max: 40 }), (n) => {
      const f = steps(n);
      return isMonotone(f) && f(1) === 1 && f(0) === 0;
    }));
  });
  it('refuses n under 1', () => {
    expect(() => steps(0)).toThrow(RangeError);
  });
});
