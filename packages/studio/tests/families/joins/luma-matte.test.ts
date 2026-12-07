import { describe, expect, it } from 'vitest';
import {
  lumaMatteWipe,
} from '../../../src/families/joins/luma-matte';
import {
  matteSvg, MATTES, threshold,
} from '../../../src/families/joins/matte';
import { joinExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';

const env = { fps: 30, frames: 16, safe: { top: 0, bottom: 0, left: 0,
  right: 0 }, canvas: { width: 1080, height: 1920, fps: 30, frames: 240 } };
const spec = { matte: 'cloud' as const, seed: 7, softness: 0.14,
  scale: 1, mirror: false };

describe('luma-matte-wipe', () => {
  it('lets nothing through at the start and all of it at the end', () => {
    // Fractal noise lies within 0.1 to 0.9: the threshold clears both.
    expect(threshold(0, 0.1)).toBeCloseTo(0.1, 9);
    expect(threshold(1, 0.1)).toBeGreaterThanOrEqual(0.9 + 0.2 - 1e-9);
  });

  it('raises the threshold monotonically', () => {
    let last = -1;
    for (let i = 0; i <= 100; i++) {
      const t = threshold(i / 100, 0.08);
      expect(t).toBeGreaterThanOrEqual(last);
      last = t;
    }
  });

  it('is the same picture for the same seed and progress', () => {
    const a = matteSvg(spec, 0.4, 1080, 1920);
    expect(matteSvg(spec, 0.4, 1080, 1920)).toBe(a);
    expect(matteSvg({ ...spec, seed: 8 }, 0.4, 1080, 1920)).not.toBe(a);
    expect(matteSvg({ ...spec, mirror: true }, 0.4, 1080, 1920))
      .not.toBe(a);
  });

  it('makes each matte from its own noise', () => {
    const set = new Set(MATTES.map((m) => matteSvg({ ...spec, matte: m },
      0.4, 1080, 1920)));
    expect(set.size).toBe(MATTES.length);
  });

  it('puts the matte on the new picture and nothing on the old', () => {
    const r = lumaMatteWipe.apply(spec, 0.5, env);
    expect(String(r.in.style?.maskImage)).toContain('feTurbulence'
      .replace(/./g, (c) => encodeURIComponent(c)));
    expect(r.out.style).toBeUndefined();
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(joinExample(lumaMatteWipe)).ok).toBe(true);
  });
});
