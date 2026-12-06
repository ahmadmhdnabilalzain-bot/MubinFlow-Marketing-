import { describe, expect, it } from 'vitest';
import {
  contrastRatio, coverFit, scrimAlpha, srgbToLinear, linearToSrgb,
  visibleCrop,
} from '../src/picturekit';

describe('contrast and scrim', () => {
  it('white on black is 21', () => {
    expect(contrastRatio(1, 0)).toBeCloseTo(21, 5);
  });

  it('sRGB round trip', () => {
    for (const g of [0, 0.1, 0.5, 0.9, 1]) {
      expect(linearToSrgb(srgbToLinear(g))).toBeCloseTo(g, 6);
    }
  });

  it('needs no scrim over a dark picture', () => {
    expect(scrimAlpha(0.1, 1, 4.5)).toBe(0);
  });

  it('reaches the target over a bright picture', () => {
    for (const g of [0.6, 0.8, 1]) {
      const a = scrimAlpha(g, 1, 4.5);
      expect(a).toBeGreaterThan(0);
      const after = srgbToLinear(g * (1 - a));
      expect(contrastRatio(1, after)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('grows with the brightness of the picture', () => {
    expect(scrimAlpha(0.9, 1, 4.5)).toBeGreaterThan(scrimAlpha(0.6, 1, 4.5));
    expect(scrimAlpha(0.9, 1, 7)).toBeGreaterThan(scrimAlpha(0.9, 1, 4.5));
  });

  it('works for dark text over a dark picture with a white scrim', () => {
    const a = scrimAlpha(0.3, 0, 4.5);
    const g = 0.3 + 0.7 * a;
    expect(contrastRatio(0, srgbToLinear(g))).toBeGreaterThanOrEqual(4.5);
  });
});

describe('cover fit', () => {
  it('keeps the part of the picture the focus names', () => {
    const left = coverFit(1920, 1080, 1080, 1920, 0, 0.5);
    const right = coverFit(1920, 1080, 1080, 1920, 1, 0.5);
    expect(left.left).toBeCloseTo(0);
    expect(right.left).toBeCloseTo(1080 - right.width);
    expect(visibleCrop(1920, 1080, 1080, 1920, 0, 0.5).x).toBeCloseTo(0);
    expect(visibleCrop(1920, 1080, 1080, 1920, 1, 0.5).x)
      .toBeCloseTo(1920 - 607.5, 1);
  });

  it('fills the canvas and centres a landscape picture', () => {
    const f = coverFit(1920, 1080, 1080, 1920);
    expect(f.height).toBeCloseTo(1920);
    expect(f.width).toBeCloseTo(3413.33, 1);
    expect(f.left).toBeCloseTo((1080 - f.width) / 2);
    expect(f.top).toBeCloseTo(0);
  });

  it('visible crop of a landscape source is a centred slice', () => {
    const v = visibleCrop(1920, 1080, 1080, 1920);
    expect(v.h).toBeCloseTo(1080);
    expect(v.w).toBeCloseTo(607.5, 1);
    expect(v.x).toBeCloseTo((1920 - v.w) / 2);
  });
});
