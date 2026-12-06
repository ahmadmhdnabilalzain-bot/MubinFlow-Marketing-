import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  dampingRatio, framesToRest, peakFrame, peakOvershoot, springAt,
  springByBounce, springValue,
} from '../../src/core/spring';
import { SPRING_TABLE } from '../../src/core/spring-table';
import { spring as oldSpring } from '../../src/easing';

describe('spring table', () => {
  it('equals the closed-form functions row by row', () => {
    for (const [k, c, zeta, over, peak, rest] of SPRING_TABLE) {
      const s = { stiffness: k, damping: c };
      expect(dampingRatio(s)).toBeCloseTo(zeta, 3);
      expect(peakOvershoot(s)).toBeCloseTo(over, 4);
      const pf = peakFrame(s);
      if (peak === null) expect(pf).toBeNull();
      else expect(pf).toBeCloseTo(peak, 1);
      expect(framesToRest(s)).toBe(rest);
    }
  });

  it('holds the house spring: 4.3 per cent, rest at frame 14', () => {
    const s = { stiffness: 200, damping: 20 };
    expect(peakOvershoot(s)).toBeCloseTo(0.043, 3);
    expect(framesToRest(s)).toBe(14);
  });

  it('peak value of the curve equals the stated overshoot', () => {
    for (const [k, c, , over] of SPRING_TABLE) {
      const s = { stiffness: k, damping: c };
      let top = 0;
      for (let f = 0; f <= 120; f += 0.05) top = Math.max(top, springAt(s, f));
      expect(top - 1).toBeCloseTo(over, 3);
    }
  });
});

describe('closed form', () => {
  it('starts at 0, ends at 1 and agrees with src/easing.ts', () => {
    const s = { stiffness: 200, damping: 20 };
    expect(springValue(s, 0)).toBe(0);
    expect(springValue(s, 5)).toBeCloseTo(1, 12);
    for (const t of [0.05, 0.2, 0.37]) {
      expect(springValue(s, t)).toBeCloseTo(oldSpring(s, t), 12);
    }
  });

  it('is exact at a fractional frame (matches a fine numerical solve)', () => {
    const m = 1.3;
    const s = { mass: m, stiffness: 180, damping: 19 };
    let x = 0;
    let v = 0;
    const dt = 1e-5;
    for (let t = 0; t < 0.4; t += dt) {
      const a = (-s.stiffness * (x - 1) - s.damping * v) / m;
      v += a * dt;
      x += v * dt;
    }
    expect(springValue(s, 0.4)).toBeCloseTo(x, 3);
    expect(springAt(s, 12.0)).toBeCloseTo(springValue(s, 0.4), 12);
  });

  it('is continuous over critical and over-damped ratios', () => {
    for (const c of [27.9, 28, 28.1, 40, 80]) {
      const s = { stiffness: 196, damping: c };
      let prev = 0;
      for (let t = 0.01; t < 1.5; t += 0.01) {
        const v = springValue(s, t);
        expect(v).toBeGreaterThanOrEqual(prev - 1e-9);
        expect(v).toBeLessThanOrEqual(1 + 0.01);
        prev = v;
      }
    }
  });

  it('refuses impossible parameters', () => {
    expect(() => springValue({ stiffness: 0, damping: 1 }, 1)).toThrow();
    expect(() => springValue({ stiffness: 1, damping: -1 }, 1)).toThrow();
  });
});

describe('bounce and duration', () => {
  it('rests exactly at the asked frame', () => {
    for (const bounce of [0, 0.2, 0.5, 0.8]) {
      for (const dur of [12, 24, 36]) {
        expect(framesToRest(springByBounce(bounce, dur))).toBe(dur);
      }
    }
  });

  it('more bounce gives more overshoot; none gives none', () => {
    const o = (b: number) => peakOvershoot(springByBounce(b, 24));
    expect(o(0)).toBe(0);
    expect(o(0.3)).toBeGreaterThan(0);
    expect(o(0.6)).toBeGreaterThan(o(0.3));
  });

  it('is a property: rest frame equals duration', () => {
    fc.assert(fc.property(
      fc.double({ min: 0, max: 1, noNaN: true }),
      fc.integer({ min: 6, max: 60 }),
      (b, d) => framesToRest(springByBounce(b, d)) === d), { numRuns: 40 });
  });
});
