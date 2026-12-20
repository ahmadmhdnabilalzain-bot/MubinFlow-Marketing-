import { describe, expect, it } from 'vitest';
import { recursiveGrid } from '../src';
import { diff, flat, rect, scene } from './kit';

describe('recursive grid', () => {
  it('cuts a busy picture into more cells than a flat one', () => {
    const flatCells = recursiveGrid(flat(128, 128, 0.5)).marks.length;
    const busy = recursiveGrid(scene()).marks.length;
    expect(flatCells).toBe(16);
    expect(busy).toBeGreaterThan(flatCells * 2);
  });

  it('cells tile the picture exactly, with no overlap', () => {
    const src = scene(), got = recursiveGrid(src);
    const area = got.marks.reduce((s, m) => s + m.w * m.h, 0);
    expect(area).toBe(src.width * src.height);
  });

  it('cuts deeper where the detail is', () => {
    const src = flat(128, 128, 0.2);
    rect(src, 0, 0, 40, 40, 0.9);
    rect(src, 6, 6, 20, 20, 0.1);
    const got = recursiveGrid(src, { minDepth: 1 });
    const inside = got.marks.filter((m) => m.x < 40 && m.y < 40);
    const far = got.marks.filter((m) => m.x >= 64 && m.y >= 64);
    expect(Math.min(...inside.map((m) => m.w))).toBeLessThan(
      Math.min(...far.map((m) => m.w)));
  });

  it('differs from the source and draws the gap lines', () => {
    const src = scene(), got = recursiveGrid(src, { gap: 2 });
    expect(diff(got.raster, src)).toBeGreaterThan(0.02);
    const first = got.marks[0]!;
    const i = (first.y * got.raster.width + first.x) * 4;
    expect(got.raster.data[i]).toBeCloseTo(0x0e / 255, 2);
  });

  it('names every cell in the svg', () => {
    const got = recursiveGrid(scene());
    expect((got.svg.match(/<rect /g) ?? []).length)
      .toBe(got.marks.length + 1);
  });
});
