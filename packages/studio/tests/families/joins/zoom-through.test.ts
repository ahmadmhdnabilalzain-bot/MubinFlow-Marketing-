import { describe, expect, it } from 'vitest';
import {
  zoomPeak, zoomThrough,
} from '../../../src/families/joins/zoom-through';
import { joinExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';

const env = { fps: 30, frames: 15, safe: { top: 0, bottom: 0, left: 0,
  right: 0 }, canvas: { width: 1080, height: 1920, fps: 30, frames: 240 } };
const pr = { x: 0.5, y: 0.5, scale: 2, arrive: 1.4, blur: 14, flash: 0.3,
  flashColor: '#ffffff' };
const sc = (s: unknown): number => Number(
  /scale\(([\d.]+)\)/.exec(String(s))?.[1]);

describe('zoom-through', () => {
  it('starts on the old picture at rest and ends on the new', () => {
    const a = zoomThrough.apply(pr, 0, env);
    const b = zoomThrough.apply(pr, 1, env);
    expect(sc(a.out.style?.transform)).toBe(1);
    expect(a.out.style?.opacity).toBe(1);
    expect(a.in.style?.opacity).toBe(0);
    expect(sc(b.in.style?.transform)).toBe(1);
    expect(b.in.style?.opacity).toBe(1);
    expect(b.out.style?.opacity).toBe(0);
    expect(a.over).toBeUndefined();
  });

  it('dives: the old picture only grows, the new only settles', () => {
    let o = 0;
    let n = 99;
    for (let i = 0; i <= 100; i++) {
      const r = zoomThrough.apply(pr, i / 100, env);
      expect(sc(r.out.style?.transform)).toBeGreaterThanOrEqual(o);
      expect(sc(r.in.style?.transform)).toBeLessThanOrEqual(n);
      o = sc(r.out.style?.transform);
      n = sc(r.in.style?.transform);
    }
    expect(zoomThrough.apply(pr, 0.62, env).out.style?.transform)
      .toContain('scale(2)');
  });

  it('never shows a picture smaller than the frame', () => {
    for (let i = 0; i <= 50; i++) {
      const r = zoomThrough.apply(pr, i / 50, env);
      expect(sc(r.in.style?.transform)).toBeGreaterThanOrEqual(1);
    }
  });

  it('peaks the blur and the light in the middle', () => {
    expect(zoomPeak(0.5)).toBeCloseTo(1, 9);
    expect(zoomPeak(0)).toBeCloseTo(0, 9);
    expect(zoomPeak(1)).toBeCloseTo(0, 9);
    const m = zoomThrough.apply(pr, 0.5, env);
    expect(m.over).toHaveLength(1);
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(joinExample(zoomThrough)).ok).toBe(true);
  });
});
