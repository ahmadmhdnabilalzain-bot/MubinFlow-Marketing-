import { describe, expect, it } from 'vitest';
import { guilloche } from '../src';
import { diff, flat, meanLuma, scene } from './kit';

describe('guilloche', () => {
  it('weaves rings over the picture, unlike the source', () => {
    const src = scene(), got = guilloche(src);
    expect(got.raster.width).toBe(src.width);
    expect(diff(got.raster, src)).toBeGreaterThan(0.1);
    expect(got.info.rings).toBe(46);
  });

  it('is the same twice and differs by seed', () => {
    const a = guilloche(scene(), { rings: 12 });
    const b = guilloche(scene(), { rings: 12 });
    const c = guilloche(scene(), { rings: 12, seed: 99 });
    expect(Array.from(a.raster.data)).toEqual(Array.from(b.raster.data));
    expect(diff(a.raster, c.raster)).toBeGreaterThan(0.005);
  });

  it('puts more ink where the source is dark', () => {
    const dark = guilloche(flat(120, 120, 0.1), { rings: 20 });
    const light = guilloche(flat(120, 120, 0.9), { rings: 20 });
    expect(meanLuma(dark.raster)).toBeLessThan(meanLuma(light.raster));
  });

  it('gives an editable svg of one path a segment', () => {
    const got = guilloche(scene(), { rings: 5 });
    expect(got.svg.startsWith('<svg')).toBe(true);
    expect((got.svg.match(/<path /g) ?? []).length).toBe(got.info.segments);
    expect(got.info.segments).toBeGreaterThanOrEqual(5);
  });

  it('refuses a colour that is not #rrggbb', () => {
    expect(() => guilloche(scene(), { ink: 'navy' })).toThrow(/#rrggbb/);
  });
});
