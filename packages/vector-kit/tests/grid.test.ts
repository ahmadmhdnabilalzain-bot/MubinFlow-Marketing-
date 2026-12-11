import { describe, expect, it } from "vitest";
import { PHI, circleGrid, constructionGrid, crossings, goldenGrid,
  guideSvg, modularGrid, snap } from "../src/grid";

describe("construction grids", () => {
  it("builds concentric circles that end on the edge", () => {
    const g = circleGrid(100, 4);
    expect(g.circles.map((c) => c.r)).toEqual([12.5, 25, 37.5, 50]);
    expect(guideSvg(g)).toContain("<circle");
  });

  it("keeps circleGrid as an alias of constructionGrid", () => {
    expect(circleGrid).toBe(constructionGrid);
    expect(constructionGrid(100).circles).toHaveLength(4);
  });

  it("cuts a golden rectangle into shrinking squares", () => {
    const sq = goldenGrid(1000, 6);
    expect(sq).toHaveLength(6);
    for (let i = 1; i < sq.length; i++) {
      expect(sq[i]!.w / sq[i - 1]!.w).toBeCloseTo(1 / PHI, 6);
      expect(sq[i]!.w).toBeCloseTo(sq[i]!.h, 9);
    }
    expect(sq[0]!.w).toBeCloseTo(1000 / PHI, 6);
  });

  it("lays modular cells with gutters that fill the box", () => {
    const cells = modularGrid(100, 60, 4, 3, 4);
    expect(cells).toHaveLength(12);
    const last = cells[11]!;
    expect(last.x + last.w).toBeCloseTo(100, 9);
    expect(last.y + last.h).toBeCloseTo(60, 9);
  });

  it("finds where two guide circles cross", () => {
    const pts = crossings({ cx: 0, cy: 0, r: 10 }, { cx: 10, cy: 0, r: 10 });
    expect(pts).toHaveLength(2);
    for (const p of pts) expect(p.x).toBeCloseTo(5, 3);
  });

  it("snaps to the step", () => {
    expect(snap(13, 8)).toBe(16);
    expect(snap(11, 8)).toBe(8);
  });
});
