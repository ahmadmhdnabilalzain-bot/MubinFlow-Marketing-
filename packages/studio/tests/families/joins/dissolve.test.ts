import { describe, expect, it } from 'vitest';
import { dissolve, dissolveMix } from '../../../src/families/joins/dissolve';
import { joinExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';

const env = { fps: 30, frames: 40, safe: { top: 0, bottom: 0, left: 0,
  right: 0 }, canvas: { width: 1080, height: 1920, fps: 30, frames: 240 } };
const pr = { ease: 'sineInOut' as const };
const op = (t: number): [number, number] => {
  const r = dissolve.apply(pr, t, env);
  return [Number(r.out.style?.opacity), Number(r.in.style?.opacity)];
};

describe('dissolve', () => {
  it('starts on the outgoing clip and ends on the incoming one', () => {
    expect(op(0)).toEqual([1, 0]);
    expect(op(1)).toEqual([0, 1]);
  });

  it('is monotone and the two shares always make one', () => {
    let last = -1;
    for (let i = 0; i <= 200; i++) {
      const [o, n] = op(i / 200);
      expect(o + n).toBeCloseTo(1, 9);
      expect(n).toBeGreaterThanOrEqual(last);
      last = n;
    }
  });

  it('is smooth at fractional progress (motion blur samples)', () => {
    expect(Math.abs(op(0.5001)[1] - op(0.5)[1])).toBeLessThan(0.001);
    expect(dissolveMix({ ease: 'linear' }, 0.25)).toBeCloseTo(0.25, 6);
  });

  it('draws nothing over the clips', () => {
    expect(dissolve.apply(pr, 0.5, env).over).toBeUndefined();
  });

  it('has a worked example that validates', () => {
    const v = validateComposition(joinExample(dissolve));
    expect(v.ok).toBe(true);
  });
});
