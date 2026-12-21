import { describe, expect, it } from "vitest";
import {
  columnCount, fitBox, flipDelta, flipTransform, layoutMasonry, nextHead,
} from "./index";

const RATIOS = [1.25, 0.75, 1.5, 1, 0.66, 1.33, 1.1, 0.8, 1.6, 1, 0.9, 1.4];

describe("masonry layout", () => {
  it("puts each item in the shortest column", () => {
    const l = layoutMasonry([1, 2, 1, 1], 320, 2, 20, false);
    expect(l.placements.map((p) => p.column)).toEqual([0, 1, 0, 1]);
    expect(l.placements[2]!.y).toBeCloseTo(l.placements[0]!.h + 20);
  });
  it("knows the full height before any picture loads", () => {
    const a = layoutMasonry(RATIOS, 900, 3, 16, false, 28);
    const b = layoutMasonry(RATIOS, 900, 3, 16, false, 28);
    expect(a.height).toBe(b.height);
    expect(a.height).toBeGreaterThan(0);
    const bottom = Math.max(...a.placements.map((p) => p.y + p.h));
    expect(a.height).toBeCloseTo(bottom);
  });
  it("never overlaps two items in one column", () => {
    const l = layoutMasonry(RATIOS, 900, 3, 16, false);
    for (const c of [0, 1, 2]) {
      const col = l.placements.filter((p) => p.column === c);
      col.slice(1).forEach((p, k) =>
        expect(p.y).toBeGreaterThanOrEqual(col[k]!.y + col[k]!.h));
    }
  });
  it("mirrors the column order in right-to-left", () => {
    const ltr = layoutMasonry(RATIOS, 900, 3, 16, false);
    const rtl = layoutMasonry(RATIOS, 900, 3, 16, true);
    const w = ltr.placements[0]!.w;
    expect(ltr.placements[0]!.x).toBe(0);
    expect(rtl.placements[0]!.x).toBeCloseTo(900 - w);
    ltr.placements.forEach((p, i) => {
      expect(rtl.placements[i]!.column).toBe(p.column);
      expect(rtl.placements[i]!.x + p.x + p.w).toBeCloseTo(900);
    });
  });
  it("counts columns from the width", () => {
    expect(columnCount(375, 220, 16)).toBe(1);
    expect(columnCount(1440, 220, 16)).toBe(6);
    expect(columnCount(5000, 220, 16, 4)).toBe(4);
  });
});

describe("FLIP maths", () => {
  it("inverts the last box back onto the first", () => {
    const d = flipDelta({ x: 10, y: 20, w: 100, h: 50 },
      { x: 110, y: 70, w: 400, h: 200 });
    expect(d).toEqual({ dx: -100, dy: -50, sx: 0.25, sy: 0.25 });
    expect(flipTransform(d)).toBe("translate(-100px, -50px) scale(0.25, 0.25)");
  });
  it("is the identity when nothing moved", () => {
    const b = { x: 5, y: 5, w: 80, h: 60 };
    expect(flipDelta(b, b)).toEqual({ dx: 0, dy: 0, sx: 1, sy: 1 });
  });
  it("fits a tall and a wide picture inside the viewport", () => {
    const tall = fitBox(2, 1440, 900), wide = fitBox(0.5, 375, 800);
    expect(tall.h).toBeLessThanOrEqual(900 * 0.9 + 0.01);
    expect(tall.h / tall.w).toBeCloseTo(2);
    expect(wide.w).toBeLessThanOrEqual(375 * 0.9 + 0.01);
    expect(wide.x).toBeCloseTo((375 - wide.w) / 2);
  });
});

describe("panel keys", () => {
  it("swaps left and right in right-to-left rows", () => {
    expect(nextHead("ArrowRight", 0, 4, false, true)).toBe(1);
    expect(nextHead("ArrowRight", 0, 4, true, true)).toBe(3);
    expect(nextHead("ArrowLeft", 0, 4, true, true)).toBe(1);
  });
  it("uses up and down for stacked panels, and Home and End", () => {
    expect(nextHead("ArrowDown", 1, 4, false, false)).toBe(2);
    expect(nextHead("ArrowUp", 0, 4, false, false)).toBe(3);
    expect(nextHead("Home", 2, 4, false, true)).toBe(0);
    expect(nextHead("End", 0, 4, false, true)).toBe(3);
    expect(nextHead("a", 0, 4, false, true)).toBe(-1);
  });
});
