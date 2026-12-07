import { describe, expect, it } from 'vitest';
import {
  gridBoxes, ROWS, mixBox,
} from '../../../src/families/picture/grid-layout';
import {
  splitGrid, idsOf,
} from '../../../src/families/picture/split-grid';

const g = (count: number, rtl = false) => gridBoxes({ count, width: 1080,
  height: 1920, gutter: 16, margin: 16, rtl });
const env = { fps: 30, canvas: { width: 1080, height: 1920, fps: 30,
  frames: 120 }, safe: { top: 0, bottom: 0, left: 0, right: 0 },
clipFrames: 120 };

describe('split grid layout', () => {
  it('has a box for every tile, inside the margin', () => {
    for (const n of Object.keys(ROWS).map(Number)) {
      const boxes = g(n);
      expect(boxes.length).toBe(n);
      for (const b of boxes) {
        expect(b.x).toBeGreaterThanOrEqual(16 - 1e-9);
        expect(b.y).toBeGreaterThanOrEqual(16 - 1e-9);
        expect(b.x + b.w).toBeLessThanOrEqual(1064 + 1e-9);
        expect(b.y + b.h).toBeLessThanOrEqual(1904 + 1e-9);
      }
    }
  });

  it('keeps one gutter between neighbours, everywhere', () => {
    const b = g(6);
    expect(b[1]!.x - (b[0]!.x + b[0]!.w)).toBeCloseTo(16, 9);
    expect(b[2]!.y - (b[0]!.y + b[0]!.h)).toBeCloseTo(16, 9);
    expect(b[4]!.y - (b[2]!.y + b[2]!.h)).toBeCloseTo(16, 9);
  });

  it('fills the grid: the tiles and gutters add up to the frame', () => {
    const b = g(4);
    const right = Math.max(...b.map((t) => t.x + t.w));
    const bottom = Math.max(...b.map((t) => t.y + t.h));
    expect(right).toBeCloseTo(1064, 9);
    expect(bottom).toBeCloseTo(1904, 9);
  });

  it('mirrors for right to left: the first tile is at the right', () => {
    const l = g(4);
    const r = g(4, true);
    expect(l[0]!.x).toBeLessThan(l[1]!.x);
    expect(r[0]!.x).toBeGreaterThan(r[1]!.x);
    expect(r[0]!.x + r[0]!.w).toBeCloseTo(1064, 9);
  });

  it('mixes two boxes linearly', () => {
    const m = mixBox({ x: 0, y: 0, w: 10, h: 10 },
      { x: 10, y: 20, w: 30, h: 50 }, 0.5);
    expect(m).toEqual({ x: 5, y: 10, w: 20, h: 30 });
  });
});

describe('split grid component', () => {
  it('reads ids in order and refuses a layout that is not offered', () => {
    expect(idsOf({ sources: 'a, b ,c' })).toEqual(['a', 'b', 'c']);
    const five = { sources: 'a,b,c,d,e', expand: 0, expandAt: 0,
      expandFrames: 15 };
    expect(splitGrid.check?.(five, env)?.length).toBe(1);
    const ok = { ...five, sources: 'a,b,c,d' };
    expect(splitGrid.check?.(ok, env)).toEqual([]);
  });

  it('refuses an expansion of a tile that is not there or too late', () => {
    const base = { sources: 'a,b', expand: 3, expandAt: 10,
      expandFrames: 15 };
    expect(splitGrid.check?.(base, env)?.length).toBe(1);
    const late = { ...base, expand: 1, expandAt: 115 };
    expect(splitGrid.check?.(late, env)?.length).toBe(1);
  });
});
