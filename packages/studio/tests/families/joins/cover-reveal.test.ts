import { describe, expect, it } from 'vitest';
import {
  coverRevealSlide, edgeShadow,
} from '../../../src/families/joins/cover-reveal';
import { joinExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';

const env = { fps: 30, frames: 12, safe: { top: 0, bottom: 0, left: 0,
  right: 0 }, canvas: { width: 1080, height: 1920, fps: 30, frames: 240 } };
const base = { mode: 'cover' as const, way: 'forward' as const,
  reading: 'ltr' as const, drift: 0.25, shadow: 0.7,
  ease: 'standard' as const };
const tx = (s: unknown): number => Number(
  /translate\((-?[\d.]+)px/.exec(String(s))?.[1] ?? 0);

describe('cover-reveal-slide', () => {
  it('cover: the new panel runs from the edge to rest', () => {
    const a = coverRevealSlide.apply(base, 0, env);
    const b = coverRevealSlide.apply(base, 1, env);
    expect(tx(a.in.style?.transform)).toBe(1080);
    expect(tx(b.in.style?.transform)).toBe(0);
    expect(tx(a.out.style?.transform)).toBe(0);
    expect(tx(b.out.style?.transform)).toBeCloseTo(-270, 3);
  });

  it('push: both move the whole way, so no gap opens', () => {
    for (let i = 0; i <= 20; i++) {
      const r = coverRevealSlide.apply({ ...base, mode: 'push' }, i / 20,
        env);
      expect(tx(r.in.style?.transform) - tx(r.out.style?.transform))
        .toBeCloseTo(1080, 2);
    }
  });

  it('reveal: the old panel leaves and is above the new one', () => {
    const m = coverRevealSlide.apply({ ...base, mode: 'reveal' }, 0.5,
      env);
    expect(tx(m.out.style?.transform)).toBeLessThan(0);
    expect(m.out.style?.zIndex).toBeDefined();
    expect(m.in.style?.zIndex).toBeUndefined();
  });

  it('is only raised and shadowed inside the window', () => {
    expect(coverRevealSlide.apply(base, 0.5, env).in.style?.boxShadow)
      .not.toBe('none');
    const end = coverRevealSlide.apply(base, 1, env).in.style;
    expect(end?.zIndex).toBeUndefined();
    expect(end?.boxShadow).toBeUndefined();
    expect(edgeShadow(0, 1, 0)).toBe('none');
  });

  it('mirrors for an Arabic piece', () => {
    const r = coverRevealSlide.apply({ ...base, reading: 'rtl' }, 0, env);
    expect(tx(r.in.style?.transform)).toBe(-1080);
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(joinExample(coverRevealSlide)).ok).toBe(
      true);
  });
});
