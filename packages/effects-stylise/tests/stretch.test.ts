import { describe, expect, it } from 'vitest';
import { pixelStretch } from '../src';
import { at, diff, flat, rect, scene } from './kit';

/** Dark ground with one bright column, so one trigger a row. */
const bar = () => {
  const r = flat(100, 40, 0.1);
  rect(r, 20, 0, 21, 40, 0.9);
  return r;
};
const OPT = { threshold: 0.5, density: 1, minLength: 0.3, maxLength: 0.3,
  band: 4 };

describe('pixel stretch', () => {
  it('smears the trigger pixel to the right', () => {
    const got = pixelStretch(bar(), { ...OPT, direction: 'right' });
    expect(at(got.raster, 10, 5)[0]).toBeCloseTo(0.1);
    for (const x of [21, 30, 49]) {
      expect(at(got.raster, x, 5)[0]).toBeCloseTo(0.9);
    }
    expect(at(got.raster, 60, 5)[0]).toBeCloseTo(0.1);
  });

  it('smears to the left, down and up too', () => {
    const l = pixelStretch(bar(), { ...OPT, direction: 'left' });
    expect(at(l.raster, 10, 5)[0]).toBeCloseTo(0.9);
    expect(at(l.raster, 30, 5)[0]).toBeCloseTo(0.1);
    const src = flat(40, 100, 0.1);
    rect(src, 0, 20, 40, 21, 0.9);
    const d = pixelStretch(src, { ...OPT, direction: 'down' });
    expect(at(d.raster, 5, 40)[0]).toBeCloseTo(0.9);
    expect(at(d.raster, 5, 10)[0]).toBeCloseTo(0.1);
    const u = pixelStretch(src, { ...OPT, direction: 'up' });
    expect(at(u.raster, 5, 10)[0]).toBeCloseTo(0.9);
    expect(at(u.raster, 5, 30)[0]).toBeCloseTo(0.1);
  });

  it('starts on dark pixels when asked', () => {
    const src = flat(100, 40, 0.9);
    rect(src, 20, 0, 21, 40, 0.1);
    const got = pixelStretch(src, { ...OPT, dark: true });
    expect(at(got.raster, 30, 5)[0]).toBeCloseTo(0.1);
  });

  it('does nothing to a picture with no pixel past the line', () => {
    const src = flat(80, 40, 0.2);
    const got = pixelStretch(src, { threshold: 0.9 });
    expect(got.info.streaks).toBe(0);
    expect(diff(got.raster, src)).toBe(0);
  });

  it('is repeatable, differs by seed, and changes a real picture', () => {
    const src = scene();
    const a = pixelStretch(src, { seed: 2 });
    const b = pixelStretch(src, { seed: 2 });
    const c = pixelStretch(src, { seed: 8 });
    expect(Array.from(a.raster.data)).toEqual(Array.from(b.raster.data));
    expect(diff(a.raster, c.raster)).toBeGreaterThan(0);
    expect(diff(a.raster, src)).toBeGreaterThan(0.01);
    expect(a.info.streaks).toBeGreaterThan(3);
  });
});

describe('pixel stretch options out of range', () => {
  it.each([0, -3, 0.4, 2.5, Number.NaN])('finishes with band %s',
    (band) => {
      const got = pixelStretch(bar(), { ...OPT, band });
      expect(at(got.raster, 30, 5)[0]).toBeCloseTo(0.9);
    });
  it('finishes when the lengths are negative', () => {
    const got = pixelStretch(bar(),
      { ...OPT, minLength: -0.5, maxLength: -0.5 });
    expect(at(got.raster, 30, 5)[0]).toBeCloseTo(0.1);
  });
});
