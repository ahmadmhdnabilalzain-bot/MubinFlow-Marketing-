import { describe, expect, it } from "vitest";
import { ease, setAt } from "../src/index";
import type { Shot } from "../src/index";

describe("easing on the shared timeline", () => {
  it("every curve starts at 0 and ends at 1", () => {
    for (const k of ["linear", "in", "out", "inOut", "outCubic",
      "outBack"] as const) {
      expect(ease(k, 0)).toBeCloseTo(0, 6);
      expect(ease(k, 1)).toBeCloseTo(1, 6);
    }
  });
  it("in is slower than linear at the start, out is faster", () => {
    expect(ease("in", 0.25)).toBeLessThan(0.25);
    expect(ease("out", 0.25)).toBeGreaterThan(0.25);
  });
});

describe("tracks lay over the shot's own settings", () => {
  const shot: Shot = { look: "x", seconds: 4, set: { speed: 1, tone: "warm" },
    tracks: [{ param: "lift", from: 0, to: 1, ease: "linear" },
      { param: "zoom", from: 1, to: 2, ease: "linear", start: 1, end: 3 }] };
  it("keeps plain settings and adds eased values", () => {
    expect(setAt(shot, 2)).toEqual({ speed: 1, tone: "warm", lift: 0.5,
      zoom: 1.5 });
  });
  it("holds before start and after end", () => {
    expect(setAt(shot, 0)["zoom"]).toBe(1);
    expect(setAt(shot, 4)["zoom"]).toBe(2);
  });
  it("stacked tracks on one parameter: the later one wins while active",
    () => {
      const s: Shot = { look: "x", seconds: 4, tracks: [
        { param: "p", from: 0, to: 10, ease: "linear" },
        { param: "p", from: 100, to: 200, ease: "linear", start: 2 }] };
      expect(setAt(s, 1)["p"]).toBeCloseTo(2.5, 6);
      expect(setAt(s, 3)["p"]).toBeCloseTo(150, 6);
    });
});
