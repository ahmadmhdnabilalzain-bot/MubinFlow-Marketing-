import { describe, expect, it } from 'vitest';
import { flashAndLeak, lightAt } from '../../../src/families/joins/flash-leak';
import { joinExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';

const env = { fps: 30, frames: 12, safe: { top: 0, bottom: 0, left: 0,
  right: 0 }, canvas: { width: 1080, height: 1920, fps: 30, frames: 240 } };
const pr = { look: 'leak' as const, color: '#ffb066', peak: 0.5,
  cut: 0.4, x: 0.5, blend: 'screen' as const };
const op = (t: number, side: 'out' | 'in'): number =>
  Number(flashAndLeak.apply(pr, t, env)[side].style?.opacity);

describe('flash-and-leak', () => {
  it('is the old picture before the cut and the new after', () => {
    expect([op(0, 'out'), op(0, 'in')]).toEqual([1, 0]);
    expect([op(0.39, 'out'), op(0.39, 'in')]).toEqual([1, 0]);
    expect([op(0.41, 'out'), op(0.41, 'in')]).toEqual([0, 1]);
    expect([op(1, 'out'), op(1, 'in')]).toEqual([0, 1]);
  });

  it('peaks on the cut, and never above the peak given', () => {
    expect(lightAt(0.4, 0.4)).toBeCloseTo(1, 9);
    let top = 0;
    for (let i = 0; i <= 100; i++) top = Math.max(top, lightAt(i / 100, 0.4));
    expect(top).toBeLessThanOrEqual(1);
    const m = flashAndLeak.apply(pr, 0.4, env).over?.[0];
    expect(Number(m?.style?.opacity)).toBeCloseTo(0.5, 2);
  });

  it('has no light at the ends of the window', () => {
    expect(lightAt(0, 0.4)).toBe(0);
    expect(lightAt(1, 0.4)).toBe(0);
    expect(flashAndLeak.apply(pr, 0, env).over).toBeUndefined();
  });

  it('refuses a window that would read as a strobe', () => {
    expect(flashAndLeak.check?.(pr, { ...env, frames: 4 })).toHaveLength(1);
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(joinExample(flashAndLeak)).ok).toBe(true);
  });
});
