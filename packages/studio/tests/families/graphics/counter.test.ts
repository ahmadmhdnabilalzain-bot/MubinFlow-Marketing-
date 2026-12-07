import { describe, expect, it } from 'vitest';
import {
  counter, places, stripAt, valueAt,
} from '../../../src/families/graphics/counter';
import { resolveProps } from '../../../src/component';

const pr = (o: object = {}) =>
  resolveProps(counter, { to: 12480, ...o }) as never;

describe('value', () => {
  it('starts at from, never goes backwards, lands exactly on to', () => {
    const p = pr({ from: 100, to: 12480, delay: 6, duration: 36 });
    expect(valueAt(p, 0)).toBe(100);
    expect(valueAt(p, 6)).toBe(100);
    let last = 0;
    for (let f = 0; f <= 60; f += 0.25) {
      const v = valueAt(p, f);
      expect(v).toBeGreaterThanOrEqual(last);
      expect(v).toBeLessThanOrEqual(12480);
      last = v;
    }
    expect(valueAt(p, 42)).toBe(12480);
    expect(valueAt(p, 400)).toBe(12480);
  });

  it('counts down when from is above to', () => {
    const p = pr({ from: 500, to: 20, delay: 0, duration: 30 });
    expect(valueAt(p, 10)).toBeLessThan(500);
    expect(valueAt(p, 10)).toBeGreaterThan(20);
    expect(valueAt(p, 30)).toBe(20);
  });
});

describe('the reels', () => {
  it('stands each strip between 0 and 10 and on a whole digit at rest',
    () => {
    for (const v of [0, 7.5, 99.99, 12480, 12479.5, 19999.9]) {
      for (let k = 0; k < 5; k++) {
        const s = stripAt(v, 0, k);
        expect(s).toBeGreaterThanOrEqual(0);
        expect(s).toBeLessThanOrEqual(10);
      }
    }
    expect(stripAt(12480, 0, 0)).toBe(0);
    expect(stripAt(12480, 0, 1)).toBe(8);
    expect(stripAt(12480, 0, 4)).toBe(1);
  });

  it('turns a higher reel only as the one below it wraps', () => {
    expect(stripAt(12470, 0, 1)).toBe(7);
    expect(stripAt(12475, 0, 1)).toBe(7);
    expect(stripAt(12479, 0, 1)).toBeCloseTo(7.5, 6);
    expect(stripAt(12479.9, 0, 1)).toBeCloseTo(8, 0);
    let last = 0;
    for (let v = 12470; v <= 12480; v += 0.05) {
      const q = stripAt(v, 0, 1);
      expect(q).toBeGreaterThanOrEqual(last - 1e-9);
      last = q;
    }
  });

  it('reads decimals as places of the scaled value', () => {
    expect(stripAt(4.5, 1, 0)).toBeCloseTo(5, 9);
    expect(stripAt(4.5, 1, 1)).toBeCloseTo(4, 9);
  });

  it('numbers the places of the final text, marks have none', () => {
    expect(places('12,480')).toEqual([4, 3, null, 2, 1, 0]);
    expect(places('4.5')).toEqual([1, null, 0]);
  });
});

describe('check', () => {
  const env = (n: number) => ({ fps: 30, clipFrames: n,
    canvas: { width: 1080, height: 1920, fps: 30, frames: n },
    safe: { top: 0, bottom: 0, left: 0, right: 0 } });
  it('asks for a hold of 30 frames after the figure lands', () => {
    expect(counter.check?.(pr({ delay: 6, duration: 36 }), env(90)))
      .toEqual([]);
    expect(counter.check?.(pr({ delay: 6, duration: 36 }), env(60))
      .join(' ')).toMatch(/hold 30 frames/);
  });
});
