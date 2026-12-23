import { describe, expect, it } from 'vitest';
import { STYLISE_IDS, stylise } from '../src';
import { diff, scene } from './kit';

describe('the stylise set', () => {
  it('runs each of the five by id on the raster type', () => {
    const src = scene();
    expect(STYLISE_IDS.length).toBe(5);
    for (const id of STYLISE_IDS) {
      const got = stylise(id, src);
      expect(got.raster.width).toBe(src.width);
      expect(got.raster.data.length).toBe(src.data.length);
      expect(diff(got.raster, src)).toBeGreaterThan(0.01);
    }
  });

  it('does not change the picture it was given', () => {
    const src = scene(), before = Array.from(src.data);
    for (const id of STYLISE_IDS) stylise(id, src);
    expect(Array.from(src.data)).toEqual(before);
  });

  it('says which effects exist when the id is wrong', () => {
    expect(() => stylise('halftone', scene())).toThrow(/guilloche/);
  });
});
