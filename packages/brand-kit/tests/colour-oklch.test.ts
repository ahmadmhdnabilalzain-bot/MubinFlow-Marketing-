import { describe, expect, it } from "vitest";
import { apcaLc, darkCounterpart, pickText, ramp, readPair, stepGaps,
  toOklch } from "../src";

describe("apca", () => {
  it("matches published values for black and white", () => {
    expect(apcaLc("#000000", "#FFFFFF")).toBeCloseTo(106.04, 1);
    expect(apcaLc("#FFFFFF", "#000000")).toBeCloseTo(-107.88, 1);
  });
  it("is zero for the same colour", () => {
    expect(apcaLc("#777777", "#777777")).toBe(0);
  });
});

describe("ramp", () => {
  const r = ramp("#1F4D3A");
  it("has eleven named steps from light to dark", () => {
    expect(r.map((s) => s.name)).toEqual(["50", "100", "200", "300",
      "400", "500", "600", "700", "800", "900", "950"]);
    for (let i = 1; i < r.length; i++) {
      expect(r[i]!.l).toBeLessThan(r[i - 1]!.l);
    }
  });
  it("steps evenly in OKLCH lightness", () => {
    const g = stepGaps(r);
    expect(Math.max(...g) - Math.min(...g)).toBeLessThan(1e-9);
  });
  it("keeps the seed exactly on one step", () => {
    expect(r.some((s) => s.hex === "#1F4D3A")).toBe(true);
  });
  it("holds the hue", () => {
    const h = toOklch("#1F4D3A").h;
    for (const s of r.slice(2, 9)) {
      expect(Math.abs(toOklch(s.hex).h - h)).toBeLessThan(8);
    }
  });
  it("turns the ramp over for dark mode", () => {
    const d = darkCounterpart(r);
    expect(d[0]!.hex).toBe(r[10]!.hex);
    expect(d[0]!.name).toBe("50");
  });
  it("refuses a silly step count", () => {
    expect(() => ramp("#1F4D3A", 2)).toThrow();
  });
});

describe("pairs", () => {
  const r = ramp("#B07A1E");
  it("passes only when WCAG and APCA both pass", () => {
    expect(readPair("#000000", "#FFFFFF").pass).toBe(true);
    expect(readPair("#777777", "#FFFFFF").pass).toBe(false);
  });
  it("picks the lightest passing step on a light ground", () => {
    const p = pickText(r, "#FFFFFF", "body");
    expect(p).not.toBeNull();
    expect(p!.pass).toBe(true);
    const dark = pickText(r, "#111111", "body");
    expect(dark!.lc).toBeLessThan(0);
  });
  it("returns null when no step can pass", () => {
    expect(pickText(ramp("#808080"), "#808080")).toBeNull();
  });
});
