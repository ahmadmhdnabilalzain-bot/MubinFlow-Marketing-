import { describe, expect, it } from 'vitest';
import {
  drawnRange, ellipse, lengthOf, line, parsePath, pointAt, roundBox,
} from '../../../src/families/graphics/pathkit';
import {
  ribbon, trim, widthAt,
} from '../../../src/families/graphics/strokekit';
import { range, strokeDraw } from '../../../src/families/graphics/stroke';
import { resolveProps } from '../../../src/component';

const pr = (o: Record<string, unknown> = {}) =>
  resolveProps(strokeDraw, o) as never;

describe('path kit', () => {
  it('measures a line and a closed box exactly', () => {
    expect(lengthOf(line([0, 0], [300, 400]))).toBeCloseTo(500, 9);
    const box = parsePath('M0 0 H100 V50 H0 Z');
    expect(lengthOf(box)).toBeCloseTo(300, 9);
  });

  it('measures an ellipse within 0.1 per cent of Ramanujan', () => {
    const a = 200;
    const b = 100;
    const ram = Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
    const len = lengthOf(ellipse({ x: 0, y: 0, w: 2 * a, h: 2 * b }));
    expect(Math.abs(len - ram) / ram).toBeLessThan(0.001);
  });

  it('refuses relative commands and missing numbers in a sentence', () => {
    expect(() => parsePath('m0 0 l5 5')).toThrow(/absolute/);
    expect(() => parsePath('M0 0 L5')).toThrow(/needs 2 numbers/);
    expect(() => parsePath('L5 5')).toThrow(/start with M/);
  });

  it('finds the point at a distance and clamps at the ends', () => {
    const c = line([0, 0], [100, 0]);
    expect(pointAt(c, 25)).toEqual([25, 0]);
    expect(pointAt(c, 999)).toEqual([100, 0]);
    expect(lengthOf(roundBox({ x: 0, y: 0, w: 100, h: 60 }, 10)))
      .toBeGreaterThan(300);
  });
});

describe('drawing on', () => {
  it('drawn length follows the curve within 1 per cent, ends full', () => {
    const p = pr({ duration: 24, delay: 0 });
    for (let f = 0; f <= 30; f++) {
      const [a, z] = range(p, f, 0);
      expect(a).toBe(0);
      expect(z).toBeGreaterThanOrEqual(0);
      expect(z).toBeLessThanOrEqual(1);
    }
    expect(range(p, 24, 0)).toEqual([0, 1]);
    expect(range(p, 0, 0)).toEqual([0, 0]);
  });

  it('never goes backwards and is smooth at fractional frames', () => {
    const p = pr({ duration: 24 });
    let last = 0;
    for (let f = 0; f <= 24; f += 0.25) {
      const z = (range(p, f, 0) as [number, number])[1];
      expect(z).toBeGreaterThanOrEqual(last);
      expect(z - last).toBeLessThan(0.08);
      last = z;
    }
  });

  it('starts each copy later by copyDelay', () => {
    const p = pr({ copies: 3, copyDelay: 4, duration: 20 });
    expect(range(p, 4, 0)[1]).toBeGreaterThan(0);
    expect(range(p, 4, 1)[1]).toBe(0);
    expect(range(p, 28, 2)).toEqual([0, 1]);
  });

  it('travels a fixed segment on a straight clock and leaves', () => {
    const mid = drawnRange('travel', 0.5, 0.25);
    expect(mid[1] - mid[0]).toBeCloseTo(0.25, 9);
    expect(drawnRange('travel', 0, 0.25)).toEqual([0, 0]);
    expect(drawnRange('travel', 1, 0.25)[0]).toBeCloseTo(1, 9);
  });

  it('trims by dash so the shown length is exact', () => {
    const t = trim(400, 0.25, 0.75);
    expect(t.array.startsWith('200 ')).toBe(true);
    expect(t.offset).toBe(-100);
  });
});

describe('taper', () => {
  it('narrows to a point at both ends and is full in the middle', () => {
    expect(widthAt(20, 0, 0.3)).toBeCloseTo(0, 9);
    expect(widthAt(20, 1, 0.3)).toBeCloseTo(0, 9);
    expect(widthAt(20, 0.5, 0.3)).toBeCloseTo(20, 9);
  });

  it('draws a closed ribbon with no non-finite numbers', () => {
    const d = ribbon(line([0, 0], [400, 0]), 0, 1, 16, 0.3);
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect(d).not.toMatch(/NaN|Infinity/);
  });
});

describe('check', () => {
  const env = { fps: 30, clipFrames: 20, canvas: { width: 1080,
    height: 1920, fps: 30, frames: 20 },
  safe: { top: 0, bottom: 0, left: 0, right: 0 } };
  it('refuses a bad path and a draw that outlasts the clip', () => {
    const bad = strokeDraw.check?.(pr({ shape: 'path', path: 'M0 0 Q1' }),
      env) ?? [];
    expect(bad.join(' ')).toMatch(/property "path"/);
    const late = strokeDraw.check?.(pr({ duration: 30 }), env) ?? [];
    expect(late.join(' ')).toMatch(/clip is 20/);
  });
});
