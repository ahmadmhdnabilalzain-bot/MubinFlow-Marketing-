import { describe, expect, it } from 'vitest';
import {
  whipBlur, whipBlurPush, whipPosition,
} from '../../../src/families/joins/whip';
import { joinExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';

const env = { fps: 30, frames: 9, safe: { top: 0, bottom: 0, left: 0,
  right: 0 }, canvas: { width: 1080, height: 1920, fps: 30, frames: 240 } };
const pr = { way: 'forward' as const, reading: 'ltr' as const, blur: 70,
  settle: 0.04 };
const x = (s: unknown): number => Number(
  /translate\((-?[\d.]+)px/.exec(String(s))?.[1] ?? 0);

describe('whip-blur-push', () => {
  it('starts and ends at rest and sharp', () => {
    const a = whipBlurPush.apply(pr, 0, env);
    const b = whipBlurPush.apply(pr, 1, env);
    expect(x(a.out.style?.transform)).toBe(0);
    expect(x(b.in.style?.transform)).toBe(0);
    expect(a.out.filters).toEqual([]);
    expect(b.in.filters).toEqual([]);
    expect(b.in.style?.transform).toContain('scale(1)');
  });

  it('moves the pictures forward and never backwards', () => {
    let last = -1;
    for (let i = 0; i <= 100; i++) {
      const k = whipPosition(i / 100);
      expect(k).toBeGreaterThanOrEqual(last);
      last = k;
    }
  });

  it('blurs most at the middle and is smooth at fractions', () => {
    const peak = whipBlur(70, 0.5);
    expect(peak).toBeGreaterThan(whipBlur(70, 0.1));
    expect(peak).toBeGreaterThan(whipBlur(70, 0.9));
    expect(Math.abs(whipBlur(70, 0.5001) - peak)).toBeLessThan(0.05);
    expect(peak).toBeLessThanOrEqual(70);
  });

  it('mirrors for an Arabic piece and does not for up', () => {
    const l = whipBlurPush.apply(pr, 0.3, env);
    const r = whipBlurPush.apply({ ...pr, reading: 'rtl' }, 0.3, env);
    expect(Math.sign(x(l.in.style?.transform))).toBe(
      -Math.sign(x(r.in.style?.transform)));
    const u = whipBlurPush.apply({ ...pr, way: 'up' }, 0.3, env);
    expect(String(u.in.filters?.[0]?.attrs.stdDeviation)).toMatch(/^0 /);
  });

  it('raises the new picture only inside the window', () => {
    expect(whipBlurPush.apply(pr, 0.5, env).in.style?.zIndex).toBeDefined();
    expect(whipBlurPush.apply(pr, 1, env).in.style?.zIndex).toBeUndefined();
  });

  it('refuses a window that is too short or too long', () => {
    expect(whipBlurPush.check?.(pr, { ...env, frames: 3 })).toHaveLength(1);
    expect(whipBlurPush.check?.(pr, env)).toHaveLength(0);
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(joinExample(whipBlurPush)).ok).toBe(true);
  });
});
