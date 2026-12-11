import { describe, expect, it } from "vitest";
import { massOf, pathOf } from "../src/paper";
import { offsetOutline } from "../src/offset";
import { outlineText } from "../src/text";

const area = (d: string) => massOf(pathOf(d)).area;

describe("offsetOutline", () => {
  it("grows a square by the distance on every side", () => {
    const d = offsetOutline("M10 10H90V90H10Z", 5);
    const b = pathOf(d).bounds;
    expect(b.x).toBeCloseTo(5, 1);
    expect(b.width).toBeCloseTo(90, 1);
    // Rounded corners: 80² + 4·80·5 + π·5².
    expect(area(d)).toBeCloseTo(6400 + 1600 + Math.PI * 25, -1);
  });

  it("shrinks with a negative distance", () => {
    const b = pathOf(offsetOutline("M10 10H90V90H10Z", -5)).bounds;
    expect(b.x).toBeCloseTo(15, 1);
    expect(b.width).toBeCloseTo(70, 1);
  });

  it("closes a counter as the ink grows and opens it as it shrinks", () => {
    const ring = "M0 0H100V100H0ZM30 30V70H70V30Z";
    // Outer 110² less rounded corners, hole 30².
    expect(area(offsetOutline(ring, 5))).toBeCloseTo(11178, -1);
    expect(area(offsetOutline(ring, -5))).toBeCloseTo(5621, -1);
    const small = pathOf(offsetOutline(ring, 5));
    const hole = (small as paper.CompoundPath).children[1]!.bounds;
    expect(hole.width).toBeCloseTo(30, 0);
    const fat = pathOf(offsetOutline(ring, -5));
    expect(((fat as paper.CompoundPath).children[1]!).bounds.width)
      .toBeCloseTo(50, 0);
  });

  it("erases a stroke thinner than the shrink", () => {
    expect(offsetOutline("M0 0H100V4H0Z", -3)).toBe("");
  });

  it("returns the path itself for a zero offset", () => {
    expect(offsetOutline("M0 0H10V10Z", 0)).toBe("M0 0H10V10Z");
  });

  it("thickens a real word by about twice the distance per stem",
    async () => {
      const o = await outlineText("noto-sans-bold", "Mubin", 100);
      const t0 = Date.now();
      const grown = offsetOutline(o.d, 1);
      expect(Date.now() - t0).toBeLessThan(15000);
      const b0 = pathOf(o.d).bounds, b1 = pathOf(grown).bounds;
      expect(b1.width - b0.width).toBeCloseTo(2, 0);
      expect(area(grown)).toBeGreaterThan(area(o.d));
      expect(area(offsetOutline(o.d, -1))).toBeLessThan(area(o.d));
    });
});
