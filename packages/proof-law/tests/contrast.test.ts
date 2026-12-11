import { describe, expect, it } from "vitest";
import { contrast, MIN } from "../src/contrast";
import { COLOUR, PAIRS, checkPairs } from "../src/tokens";

describe("WCAG contrast maths", () => {
  it("black on white is 21 and equal colours are 1", () => {
    expect(contrast("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrast("#777777", "#777777")).toBeCloseTo(1, 5);
  });
  it("is symmetric", () => {
    expect(contrast("#14202B", "#F5F1E8")).toBe(contrast("#F5F1E8",
      "#14202B"));
  });
});

describe("every text pair meets WCAG AA", () => {
  for (const r of checkPairs()) {
    it(`${r.name}: ${r.ratio}`, () => expect(r.ok).toBe(true));
  }
  it("text pairs reach 4.5 and non-text pairs reach 3", () => {
    for (const p of PAIRS) {
      expect(contrast(p.fg, p.bg)).toBeGreaterThanOrEqual(MIN[p.level]);
    }
  });
  it("lists the pairs the page uses", () => {
    expect(PAIRS.length).toBeGreaterThanOrEqual(15);
    expect(Object.keys(COLOUR).length).toBeGreaterThan(10);
  });
});
