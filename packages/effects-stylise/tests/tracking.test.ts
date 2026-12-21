import { describe, expect, it } from 'vitest';
import { trackingMarkers } from '../src';
import { at, diff, flat, rect, scene } from './kit';

const MARK = [215 / 255, 1, 58 / 255];
const two = () => {
  const r = flat(200, 120, 0.1);
  rect(r, 20, 30, 60, 70, 0.95);
  rect(r, 130, 50, 180, 100, 0.9);
  return r;
};
const OPT = { threshold: 0.3, cell: 4, minCells: 4, dim: 0 };
const isMark = (c: number[]) => Math.abs((c[0] ?? 0) - MARK[0]!) < 0.05
  && Math.abs((c[1] ?? 0) - MARK[1]!) < 0.05;

describe('tracking markers', () => {
  it('finds both blobs and boxes them where they are', () => {
    const got = trackingMarkers(two(), { ...OPT, markers: ['box'] });
    expect(got.info.blobs).toBe(2);
    const boxes = got.marks.filter((m) => m.kind === 'box');
    const a = boxes.find((m) => m.x < 100)!;
    expect(a.x).toBe(20); expect(a.y).toBe(28);
    expect(a.w).toBe(40); expect(a.h).toBe(44);
    expect(isMark(at(got.raster, 20, 50))).toBe(true);
    expect(isMark(at(got.raster, 40, 28))).toBe(true);
  });

  it('circles a blob around its centre', () => {
    const got = trackingMarkers(two(), { ...OPT, markers: ['circle'] });
    const c = got.marks.find((m) => m.kind === 'circle' && m.x < 100)!;
    const rad = c.w / 2, cx = c.x + rad, cy = c.y + rad;
    expect(cx).toBeCloseTo(40, 0);
    expect(isMark(at(got.raster, Math.round(cx + rad), Math.round(cy))))
      .toBe(true);
    expect(isMark(at(got.raster, Math.round(cx), Math.round(cy))))
      .toBe(false);
  });

  it('labels a blob with a chip and its own text', () => {
    const got = trackingMarkers(two(), { ...OPT, markers: ['label'],
      labels: ['SHOP'] });
    const l = got.marks.find((m) => m.label === 'SHOP')!;
    expect(l.kind).toBe('label');
    expect(isMark(at(got.raster, l.x + 1, l.y + 1))).toBe(true);
    const dark = [];
    for (let x = l.x; x < l.x + l.w; x++) {
      if (at(got.raster, x, l.y + 5)[0]! < 0.2) dark.push(x);
    }
    expect(dark.length).toBeGreaterThan(2);
  });

  it('numbers the labels it was not given a name for', () => {
    const got = trackingMarkers(two(), { ...OPT, markers: ['label'] });
    expect(got.marks.map((m) => m.label?.slice(0, 5)).sort())
      .toEqual(['ID 01', 'ID 02']);
  });

  it('draws only the kinds asked for', () => {
    const only = trackingMarkers(two(), { ...OPT, markers: ['link'] });
    expect(new Set(only.marks.map((m) => m.kind))).toEqual(
      new Set(['link']));
    expect(only.marks.length).toBe(1);
  });

  it('marks the sample scene and differs from it', () => {
    const src = scene(), got = trackingMarkers(src);
    expect(got.marks.length).toBeGreaterThan(0);
    expect(diff(got.raster, src)).toBeGreaterThan(0.02);
    expect(got.svg).toContain('<ellipse');
  });
});
