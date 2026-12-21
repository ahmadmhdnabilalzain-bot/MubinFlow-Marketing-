import { describe, expect, it } from "vitest";
import { MAX_RIPPLE, assertUsable, checkSpec, coverage, rippleAt,
  type Mask } from "./metal-paint";
import { isBlank, posterMetal } from "./poster";

// A block word: a bar across the middle, clear above and below.
const bar = (w = 120, h = 60): Mask => {
  const alpha = new Uint8ClampedArray(w * h);
  for (let y = 22; y < 38; y++) for (let x = 12; x < w - 12; x++) {
    alpha[y * w + x] = 255;
  }
  return { width: w, height: h, alpha };
};

describe("metal paint masks to a supplied logo or word", () => {
  it("paints inside the mask and leaves the rest clear", () => {
    const m = bar(), f = posterMetal(m);
    for (let i = 0; i < m.alpha.length; i++) {
      const a = f.data[i * 4 + 3]!;
      if (m.alpha[i] === 0) expect(a).toBe(0);
      else expect(a).toBe(255);
    }
    const mid = (30 * 120 + 60) * 4;
    const lit = f.data[mid]! + f.data[mid + 1]! + f.data[mid + 2]!;
    expect(lit).toBeGreaterThan(0);
  });
  it("keeps the shape of a soft edge: alpha follows the mask", () => {
    const m = bar();
    m.alpha[30 * 120 + 12] = 90;
    expect(posterMetal(m).data[(30 * 120 + 12) * 4 + 3]).toBe(90);
  });
  it("needs a real SVG or a word", () => {
    expect(() => checkSpec({ kind: "svg", svg: "" })).toThrow();
    expect(() => checkSpec({ kind: "svg", svg: "<p>no</p>" })).toThrow();
    expect(() => checkSpec({ kind: "word", text: "   " })).toThrow();
    expect(() => checkSpec({ kind: "svg",
      svg: "<svg xmlns='http://www.w3.org/2000/svg'/>" })).not.toThrow();
    expect(() => checkSpec({ kind: "word", text: "MARSA" })).not.toThrow();
  });
  it("refuses an empty mask and one that floods the frame", () => {
    const empty: Mask = { width: 10, height: 10,
      alpha: new Uint8ClampedArray(100) };
    const full: Mask = { width: 10, height: 10,
      alpha: new Uint8ClampedArray(100).fill(255) };
    expect(() => assertUsable(empty)).toThrow(/empty/);
    expect(() => assertUsable(full)).toThrow(/whole frame/);
    expect(() => assertUsable({ width: 4, height: 4, alpha:
      new Uint8ClampedArray(3) })).toThrow(/size/);
    expect(assertUsable(bar())).toBeTruthy();
    expect(coverage(bar())).toBeGreaterThan(0.1);
  });
});

describe("metal paint pointer force", () => {
  it("bends the paint by at most MAX_RIPPLE", () => {
    for (let i = 0; i < 500; i++) {
      const [dx, dy] = rippleAt(Math.sin(i) * 2, Math.cos(i * 1.7) * 2,
        { x: 0.01, y: 0, active: true });
      expect(Math.hypot(dx, dy)).toBeLessThanOrEqual(MAX_RIPPLE + 1e-9);
    }
    expect(rippleAt(0.3, 0, { x: 0, y: 0, active: false })).toEqual([0, 0]);
    expect(rippleAt(0, 0, { x: NaN, y: 0, active: true })).toEqual([0, 0]);
  });
});

describe("metal paint is never a black frame", () => {
  it("lights the painted pixels", () => {
    expect(isBlank(posterMetal(bar()))).toBe(false);
  });
});
