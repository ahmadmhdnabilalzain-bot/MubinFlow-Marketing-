import { describe, expect, it } from "vitest";
import {
  beamProgress, dashOffset, mirrorPathD, pathThrough,
} from "./spec";

describe("beam progress", () => {
  // A beam 1000 tall in an 800 view: it crosses over 1800 px of scroll.
  // top = 800 - scroll, so the crossing starts at scroll 0.
  const at = (scroll: number, span: [number, number] = [0, 1]): number =>
    beamProgress(800 - scroll, 1000, 800, span);
  it("equals the scroll fraction at five sample scrolls", () => {
    const want: [number, number][] = [
      [0, 0], [450, 0.25], [900, 0.5], [1350, 0.75], [1800, 1]];
    for (const [scroll, p] of want) {
      expect(at(scroll)).toBeCloseTo(p, 10);
    }
  });
  it("finishes early when the span ends before the crossing does", () => {
    expect(at(900, [0, 0.5])).toBe(1);
    expect(at(450, [0, 0.5])).toBeCloseTo(0.5, 10);
    expect(at(0, [0.2, 0.6])).toBe(0);
  });
  it("is clamped outside the crossing", () => {
    expect(at(-500)).toBe(0);
    expect(at(5000)).toBe(1);
  });
});

describe("dash offset", () => {
  it("hides all of the path at 0 and shows all of it at 1", () => {
    expect(dashOffset(300, 0)).toBe(300);
    expect(dashOffset(300, 1)).toBe(0);
    expect(dashOffset(300, 0.25)).toBe(225);
    expect(dashOffset(300, 7)).toBe(0);
  });
});

describe("path through points", () => {
  const pts: [number, number][] = [[20, 0], [80, 100], [20, 200]];
  it("joins each pair with a smooth S-curve", () => {
    expect(pathThrough(pts, 100, false)).toBe(
      "M20 0C20 50 80 50 80 100C80 150 20 150 20 200");
  });
  it("mirrors the origin in right-to-left", () => {
    expect(pathThrough(pts, 100, true)).toBe(
      "M80 0C80 50 20 50 20 100C20 150 80 150 80 200");
  });
  it("gives an empty path for no points", () => {
    expect(pathThrough([], 100, true)).toBe("");
  });
});

describe("mirror path", () => {
  it("moves absolute x across and keeps y", () => {
    expect(mirrorPathD("M10 5L40 60", 100)).toBe("M90 5L60 60");
    expect(mirrorPathD("M10 5H30V9", 100)).toBe("M90 5H70V9");
  });
  it("flips relative moves without a width", () => {
    expect(mirrorPathD("M10 5l30 20h5v8", 100)).toBe("M90 5l-30 20h-5v8");
  });
  it("mirrors curves, point by point", () => {
    expect(mirrorPathD("M0 0C10 0 20 10 30 10", 100))
      .toBe("M100 0C90 0 80 10 70 10");
  });
  it("flips an arc's sweep and rotation", () => {
    expect(mirrorPathD("M10 10A5 5 30 0 1 20 10", 100))
      .toBe("M90 10A5 5 -30 0 0 80 10");
  });
  it("is its own inverse", () => {
    const d = "M12 3C20 9 40 9 60 30L70 31";
    expect(mirrorPathD(mirrorPathD(d, 100), 100)).toBe(d);
  });
});
