import { describe, expect, it } from 'vitest';
import { scaleAt, badge } from '../../../src/families/graphics/badge';
import {
  burst, shapePath, sizeOf,
} from '../../../src/families/graphics/badgekit';
import { resolveProps } from '../../../src/component';

const pr = (o: object = {}) => resolveProps(badge, { figure:
  { text: '30%', lang: 'en' }, ...o }) as never;

describe('the pop', () => {
  it('starts at the entry scale and is at rest at 1', () => {
    const p = pr();
    expect(scaleAt(p, 0)).toBe(0.8);
    expect(scaleAt(p, 9)).toBeCloseTo(1, 9);
    expect(Math.abs(scaleAt(p, 60) - 1)).toBeLessThan(0.0005);
  });

  it('overshoots by no more than the share asked and then settles', () => {
    for (const o of [0.02, 0.05]) {
      const p = pr({ overshoot: o });
      let top = 0;
      for (let f = 9; f < 60; f += 0.25) top = Math.max(top, scaleAt(p, f));
      expect(top - 1).toBeLessThanOrEqual(o + 1e-6);
      expect(top - 1).toBeGreaterThan(o * 0.9);
    }
  });

  it('has no overshoot when none is asked, and no step in speed', () => {
    const p = pr({ overshoot: 0 });
    for (let f = 0; f < 40; f += 0.25) {
      expect(scaleAt(p, f)).toBeLessThanOrEqual(1);
    }
    const q = pr();
    for (let f = 0.25; f < 40; f += 0.25) {
      expect(Math.abs(scaleAt(q, f) - scaleAt(q, f - 0.25)))
        .toBeLessThan(0.05);
    }
  });

  it('waits for its delay', () => {
    expect(scaleAt(pr({ delay: 20 }), 10)).toBe(0.8);
  });
});

describe('shapes', () => {
  it('sizes a ribbon and a tag wider than tall, the rest square', () => {
    expect(sizeOf('circle', 300)).toEqual([300, 300]);
    expect(sizeOf('burst', 300)).toEqual([300, 300]);
    expect(sizeOf('ribbon', 300)[0]).toBeGreaterThan(sizeOf('ribbon', 300)[1]);
    expect(sizeOf('tag', 300)[0]).toBeGreaterThan(sizeOf('tag', 300)[1]);
  });

  it('draws a burst with two points to every spike and stays in the box',
    () => {
      const d = burst(300, 16);
      const pts = d.match(/-?\d+(\.\d+)? -?\d+(\.\d+)?/g) ?? [];
      expect(pts).toHaveLength(32);
      for (const q of pts) {
        const [x, y] = q.split(' ').map(Number) as [number, number];
        expect(x).toBeGreaterThanOrEqual(-0.01);
        expect(x).toBeLessThanOrEqual(300.01);
        expect(y).toBeGreaterThanOrEqual(-0.01);
        expect(y).toBeLessThanOrEqual(300.01);
      }
    });

  it('points a tag at the reading end', () => {
    expect(shapePath('tag', 400, 200, 16, false)).toMatch(/^M\d+ 0 L400/);
    expect(shapePath('tag', 400, 200, 16, true)).toMatch(/^M\d+ 0 L0 0/);
  });
});

describe('check', () => {
  it('refuses a pop that is not at rest before the clip ends', () => {
    const env = { fps: 30, clipFrames: 20, canvas: { width: 1080,
      height: 1920, fps: 30, frames: 20 },
    safe: { top: 0, bottom: 0, left: 0, right: 0 } };
    expect(badge.check?.(pr(), env).join(' ')).toMatch(/clip is 20/);
  });
});
