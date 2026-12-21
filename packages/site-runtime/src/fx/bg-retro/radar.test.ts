import { describe, expect, it } from "vitest";
import { TAU } from "./common";
import { RADAR_FRAGMENT, blipCount, blipData, blipLit } from "./radar";

describe("radar contacts", () => {
  it("sit inside the scope, at fixed spots", () => {
    const d = blipData();
    expect(d).toHaveLength(27);
    for (let i = 0; i < 9; i++) {
      expect(Math.hypot(d[i * 3]!, d[i * 3 + 1]!)).toBeLessThan(0.7);
      expect(Math.abs(d[i * 3 + 2]!)).toBeLessThanOrEqual(Math.PI);
    }
    expect(blipData()).toEqual(d);
  });
  it("number three to nine, by the slider", () => {
    expect(blipCount(0)).toBe(3);
    expect(blipCount(1)).toBe(9);
    expect(blipCount(-5)).toBe(3);
    expect(blipCount(NaN)).toBe(3);
  });
  it("light as the sweep passes, then fade, and only the awake ones",
    () => {
      const d = blipData();
      const at = (i: number) => d[i * 3 + 2]!;
      const lit = blipLit(at(0), 1);
      expect(lit[0]).toBeCloseTo(1, 6);
      const later = blipLit(at(0) + 2, 1);
      expect(later[0]).toBeCloseTo(Math.exp(-2.2), 6);
      expect(later[0]).toBeLessThan(lit[0]!);
      const few = blipLit(at(8), 0);
      expect(few.slice(3).every((v) => v === 0)).toBe(true);
    });
  it("repeats exactly after one turn of the sweep", () => {
    for (const a of [0, 1.3, 4.9]) {
      const one = blipLit(a, 0.6), two = blipLit(a + TAU, 0.6);
      one.forEach((v, i) => expect(two[i]).toBeCloseTo(v, 6));
    }
  });
  it("is declared with the arrays the runner fills", () => {
    expect(RADAR_FRAGMENT).toContain("uniform vec3 u_bl[9]");
    expect(RADAR_FRAGMENT).toContain("uniform float u_lit[9]");
  });
});
