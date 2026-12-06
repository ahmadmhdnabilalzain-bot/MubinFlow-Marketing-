import { describe, expect, it } from 'vitest';
import {
  amountAt, amounts, positionOf, shapeAt, type Window,
} from '../../../src/families/type-in-motion/range';
import { amountsAt } from '../../../src/families/type-in-motion/text-range';

const w = (o: Partial<Window> = {}): Window => ({ start: 0, end: 100,
  offset: 0, shape: 'square', smoothness: 0, ...o });

describe('the range window', () => {
  it('covers every unit at offset 0 and none once swept off the end', () => {
    expect(amounts(w(), 5)).toEqual([1, 1, 1, 1, 1]);
    expect(amounts(w({ offset: 100 }), 5)).toEqual([0, 0, 0, 0, 0]);
  });

  it('releases the units in reading order as the window travels', () => {
    const a = amounts(w({ offset: 50 }), 6);
    expect(a).toEqual([0, 0, 0, 1, 1, 1]);
    const b = amounts(w({ offset: -50 }), 6);
    expect(b).toEqual([1, 1, 1, 0, 0, 0]);
  });

  it('has the shapes it names: edges, peaks and ramps', () => {
    expect(shapeAt('triangle', 0.5)).toBe(1);
    expect(shapeAt('triangle', 0)).toBe(0);
    expect(shapeAt('ramp-up', 0.25)).toBeCloseTo(0.25, 9);
    expect(shapeAt('ramp-down', 0.25)).toBeCloseTo(0.75, 9);
    expect(shapeAt('round', 0.5)).toBe(1);
    expect(shapeAt('smooth', 0.5)).toBe(1);
    expect(shapeAt('square', 0.3)).toBe(1);
  });

  it('is soft at a soft edge and stays within 0 to 1', () => {
    for (let pos = 0; pos <= 100; pos += 2.5) {
      const v = amountAt(w({ smoothness: 80, shape: 'smooth',
        offset: 20 }), pos);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
    expect(amountAt(w({ smoothness: 100 }), 0.1)).toBeLessThan(0.01);
    expect(positionOf(0, 4)).toBe(12.5);
  });
});

describe('text-range over time', () => {
  const pr = { start: 0, end: 100, shape: 'square' as const,
    smoothness: 0, offsetFrom: 0, offsetTo: 100, frames: 30,
    random: false, seed: 1 } as never;

  it('starts displaced and ends at rest, smoothly between', () => {
    expect(amountsAt(pr, 4, 0)).toEqual([1, 1, 1, 1]);
    expect(amountsAt(pr, 4, 30)).toEqual([0, 0, 0, 0]);
    const f = (t: number) => amountsAt(pr, 8, t).reduce((a, b) => a + b, 0);
    for (let t = 0; t < 29; t += 0.5) {
      expect(f(t + 0.5)).toBeLessThanOrEqual(f(t));
    }
  });
});
