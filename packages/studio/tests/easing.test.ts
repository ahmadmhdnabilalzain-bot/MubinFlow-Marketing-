import { describe, expect, it } from 'vitest';
import {
  EASE_PRESETS, bezier, clamp, ease, progress, spring, springOvershoot,
  SPRING_HOUSE, SPRING_CARD, type EaseName,
} from '../src/easing';

const at = (n: EaseName) => [0.1, 0.25, 0.5, 0.75].map((p) => ease(n, p));

describe('bezier presets', () => {
  it('start at 0 and end at 1', () => {
    for (const n of Object.keys(EASE_PRESETS) as EaseName[]) {
      expect(ease(n, 0)).toBe(0);
      expect(ease(n, 1)).toBe(1);
      expect(ease(n, -3)).toBe(0);
      expect(ease(n, 4)).toBe(1);
    }
  });

  it('match the library table of easing-and-springs.md', () => {
    const table: Record<string, number[]> = {
      standard: [0.16, 0.61, 0.88, 0.98],
      decelerate: [0.45, 0.69, 0.89, 0.98],
      accelerate: [0.03, 0.13, 0.37, 0.67],
      emphasised: [0.62, 0.83, 0.95, 0.99],
      expoOut: [0.49, 0.83, 0.97, 1.0],
    };
    for (const [n, want] of Object.entries(table)) {
      at(n as EaseName).forEach((v, i) =>
        expect(v).toBeCloseTo(want[i] as number, 2));
    }
  });

  it('is linear for the linear preset', () => {
    for (const p of [0.1, 0.4, 0.9]) expect(ease('linear', p)).toBeCloseTo(p);
  });

  it('is monotonic unless it overshoots by design', () => {
    const names = ['standard', 'decelerate', 'accelerate', 'expoOut'] as const;
    for (const n of names) {
      let prev = 0;
      for (let i = 1; i <= 100; i++) {
        const v = ease(n, i / 100);
        expect(v).toBeGreaterThanOrEqual(prev - 1e-9);
        prev = v;
      }
    }
  });

  it('back-out overshoots to about 1.09 and returns', () => {
    let peak = 0;
    for (let i = 0; i <= 1000; i++) {
      peak = Math.max(peak, ease('backOut', i / 1000));
    }
    expect(peak).toBeGreaterThan(1.08);
    expect(peak).toBeLessThan(1.11);
    expect(ease('backOut', 1)).toBe(1);
  });

  it('solves an arbitrary curve', () => {
    expect(bezier([0.5, 0, 0.5, 1], 0.5)).toBeCloseTo(0.5, 3);
  });
});

describe('spring', () => {
  it('house spring overshoots 4.3 per cent and settles by frame 14', () => {
    expect(springOvershoot(SPRING_HOUSE)).toBeCloseTo(0.043, 3);
    expect(spring(SPRING_HOUSE, 14 / 30)).toBeGreaterThan(0.99);
    expect(spring(SPRING_HOUSE, 14 / 30)).toBeLessThan(1.02);
  });

  it('card spring does not overshoot (under 0.1 per cent)', () => {
    expect(springOvershoot(SPRING_CARD)).toBeLessThan(0.001);
    for (let f = 0; f < 40; f++) {
      expect(spring(SPRING_CARD, f / 30)).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it('default spring is the visible rubber band of the pack', () => {
    const d = { stiffness: 100, damping: 10 };
    expect(springOvershoot(d)).toBeCloseTo(0.163, 3);
    const frames = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28];
    const want = [0, 0.17, 0.52, 0.85, 1.06, 1.16, 1.15, 1.1, 1.05, 1.0,
      0.98, 0.97, 0.98, 0.99, 1.0];
    frames.forEach((f, i) =>
      expect(spring(d, f / 30)).toBeCloseTo(want[i] as number, 1));
  });

  it('is 0 at and before time 0', () => {
    expect(spring(SPRING_HOUSE, 0)).toBe(0);
    expect(spring(SPRING_HOUSE, -1)).toBe(0);
  });
});

describe('helpers', () => {
  it('clamp and progress', () => {
    expect(clamp(5, 0, 1)).toBe(1);
    expect(progress(5, 10, 10)).toBe(0);
    expect(progress(15, 10, 10)).toBe(0.5);
    expect(progress(40, 10, 10)).toBe(1);
    expect(progress(3, 5, 0)).toBe(0);
    expect(progress(5, 5, 0)).toBe(1);
  });
});
