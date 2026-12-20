import { describe, expect, it } from "vitest";
import { clamp01, ease, lerp, writeRanges } from "../src";
import { rec } from "./helpers";

describe("easing and ranges", () => {
  it("every curve starts at 0, ends at 1 and stays in range", () => {
    for (const k of ["linear", "in", "out", "inOut"] as const) {
      expect(ease(k, 0)).toBe(0);
      expect(ease(k, 1)).toBe(1);
      expect(ease(k, 2)).toBe(1);
      expect(ease(k, -1)).toBe(0);
    }
    expect(ease("in", 0.5)).toBeLessThan(0.5);
    expect(ease("out", 0.5)).toBeGreaterThan(0.5);
  });

  it("lerp lands exactly on the end value, with no rounding", () => {
    expect(lerp(1, 0.2, 1)).toBe(0.2);
    expect(lerp(0.1, 0.7, 1)).toBe(0.7);
    expect(lerp(0, 10, 0.5)).toBe(5);
    expect(clamp01(1.5)).toBe(1);
  });

  it("writeRanges sets every parameter, each with its own curve", () => {
    const t = rec();
    writeRanges(t, [{ param: "a", from: 0, to: 10 },
      { param: "b", from: 0, to: 10, ease: "in" }], 0.5);
    expect(t.v["a"]).toBe(5);
    expect(t.v["b"]).toBeCloseTo(1.25, 5);
  });
});
