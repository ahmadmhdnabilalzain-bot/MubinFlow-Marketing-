import { describe, expect, it } from "vitest";
import { BASE, COLUMNS, RATIO, makeGrid, stepPx, stepRem } from "../src/scale";

describe("scale from two numbers", () => {
  it("step 0 is the base and each step multiplies by the ratio", () => {
    expect(stepPx(0)).toBe(BASE);
    expect(stepPx(1) / stepPx(0)).toBeCloseTo(RATIO, 2);
    expect(stepPx(3) / stepPx(2)).toBeCloseTo(RATIO, 2);
    expect(stepPx(-1)).toBeLessThan(BASE);
  });
  it("rem values follow px at 16", () => {
    expect(stepRem(0)).toBeCloseTo(BASE / 16, 3);
  });
  it("grid has 12 columns, a gutter of one unit", () => {
    const g = makeGrid();
    expect(g.columns).toBe(COLUMNS);
    expect(g.columns).toBe(12);
    expect(g.gutter).toBe(BASE);
    expect(g.margin).toBeCloseTo(BASE * RATIO * RATIO, 2);
  });
  it("12 columns and 11 gutters fill the content box", () => {
    const g = makeGrid();
    const w = 1200;
    expect(g.column(w) * 12 + g.gutter * 11).toBeCloseTo(w, 1);
  });
  it("another pair of numbers gives another system", () => {
    expect(makeGrid(16, 1.2).gutter).toBe(16);
    expect(stepPx(2, 16, 1.2)).toBeCloseTo(23.04, 2);
  });
});
