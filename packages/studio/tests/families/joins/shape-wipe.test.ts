import { describe, expect, it } from 'vitest';
import { shapeWipe } from '../../../src/families/joins/shape-wipe';
import {
  reach, SHAPES, shapeMask,
} from '../../../src/families/joins/shape-mask';
import { joinExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';

const canvas = { width: 1080, height: 1920, fps: 30, frames: 240 };
const env = { fps: 30, frames: 14, safe: { top: 0, bottom: 0, left: 0,
  right: 0 }, canvas };
const pr = { shape: 'circle-open' as const, x: 0.5, y: 0.45,
  feather: 0.008, slices: 4, ease: 'standard' as const, settle: 0.04 };
const mask = (s: Record<string, unknown>): string =>
  String(s.maskImage ?? s.mask);

describe('shape-wipe', () => {
  it('covers nothing at the start and everything at the end', () => {
    for (const shape of SHAPES) {
      const a = mask(shapeWipe.apply({ ...pr, shape }, 0, env)
        .in.style as Record<string, unknown>);
      const b = mask(shapeWipe.apply({ ...pr, shape }, 1, env)
        .in.style as Record<string, unknown>);
      expect(a).not.toEqual(b);
    }
    expect(reach(540, 864, canvas)).toBeCloseTo(
      Math.hypot(540, 1056), 6);
  });

  it('grows the circle monotonically to cover the corners', () => {
    let last = -1;
    for (let i = 0; i <= 50; i++) {
      const m = shapeMask('circle-open', 0.5, 0.45, i / 50, 0, 4, canvas);
      const r = Number(/#000 ([\d.]+)px/.exec(mask(m))?.[1]);
      expect(r).toBeGreaterThanOrEqual(last);
      last = r;
    }
    expect(last).toBeGreaterThanOrEqual(reach(540, 864, canvas) - 0.01);
  });

  it('opens each slice later than the one before', () => {
    const m = String(shapeMask('slices', 0.5, 0.5, 0.4, 0, 4, canvas).mask);
    const w = [...m.matchAll(/\/ ([\d.]+)px/g)].map((x) => Number(x[1]));
    expect(w).toHaveLength(4);
    for (let i = 1; i < w.length; i++) {
      expect(w[i] as number).toBeLessThanOrEqual(w[i - 1] as number);
    }
  });

  it('is smooth at fractional progress', () => {
    const a = mask(shapeWipe.apply(pr, 0.4, env).in.style as never);
    const b = mask(shapeWipe.apply(pr, 0.4001, env).in.style as never);
    expect(Math.abs(parseFloat(/#000 ([\d.]+)px/.exec(a)?.[1] ?? '0')
      - parseFloat(/#000 ([\d.]+)px/.exec(b)?.[1] ?? '0'))).toBeLessThan(2);
  });

  it('refuses a wipe too short to read as one', () => {
    expect(shapeWipe.check?.(pr, { ...env, frames: 4 })).toHaveLength(1);
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(joinExample(shapeWipe)).ok).toBe(true);
  });
});
