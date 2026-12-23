import { describe, expect, it } from 'vitest';
import { mondrian } from '../src';
import { at, colours, diff, flat, scene } from './kit';

describe('mondrian blocks', () => {
  it('makes the blocks asked for that tile the picture', () => {
    const src = scene(), got = mondrian(src, { blocks: 14, minSide: 20 });
    expect(got.marks.length).toBe(14);
    const area = got.marks.reduce((s, m) => s + m.w * m.h, 0);
    expect(area).toBe(src.width * src.height);
  });

  it('uses only the palette and the line colour', () => {
    const got = mondrian(scene());
    expect(colours(got.raster).size).toBeLessThanOrEqual(5);
    expect(colours(got.raster).has('22,19,15')).toBe(true);
  });

  it('draws a dark line along every block edge', () => {
    const got = mondrian(scene(), { blocks: 6, line: 6 });
    const b = got.marks.find((m) => m.x > 0)!;
    const i = ((b.y + Math.floor(b.h / 2)) * got.raster.width + b.x) * 4;
    expect(got.raster.data[i]).toBeCloseTo(22 / 255, 2);
  });

  it('is repeatable, differs by seed and from the source', () => {
    const src = scene();
    const a = mondrian(src, { seed: 3 }), b = mondrian(src, { seed: 3 });
    const c = mondrian(src, { seed: 4 });
    expect(a.marks).toEqual(b.marks);
    expect(a.marks).not.toEqual(c.marks);
    expect(diff(a.raster, src)).toBeGreaterThan(0.05);
  });

  it('keeps most blocks white and spreads the accents', () => {
    const warm = flat(160, 200, 0.5);
    for (let i = 0; i < warm.data.length; i += 4) {
      warm.data[i] = 0.8; warm.data[i + 1] = 0.45; warm.data[i + 2] = 0.2;
    }
    const got = mondrian(warm, { blocks: 20, minSide: 20, accent: 0.4 });
    const seen = new Map<string, number>();
    for (const m of got.marks) {
      const k = at(got.raster, m.x + Math.floor(m.w / 2),
        m.y + Math.floor(m.h / 2)).map((v) => Math.round(v * 255)).join();
      seen.set(k, (seen.get(k) ?? 0) + 1);
    }
    const white = seen.get('244,241,234') ?? 0;
    expect(white).toBe(12);
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });

  it('stops short of the blocks asked for when the smallest side is hit',
    () => {
      const got = mondrian(scene(), { blocks: 60, minSide: 60 });
      expect(got.marks.length).toBeLessThan(60);
      expect(got.marks.length).toBeGreaterThan(2);
    });

  it('keeps every block at least the smallest side', () => {
    const got = mondrian(scene(), { blocks: 30, minSide: 30 });
    for (const m of got.marks) {
      expect(Math.min(m.w, m.h)).toBeGreaterThanOrEqual(30);
    }
  });
});
