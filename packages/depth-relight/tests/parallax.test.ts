// Parallax by pointer: near pixels travel further than far ones, the
// focus plane stays put, and a still pointer changes nothing.
import { describe, expect, it } from "vitest";
import { parallaxUv, renderParallax } from "../src/index";
import { depthOf, grey, meanDiff, pictureOf, W, H } from "./helpers";

const s = { strength: 0.06, focus: 0.5 };

describe("parallaxUv", () => {
  it("does not move a pixel on the focus plane", () => {
    const d = depthOf(() => 0.5);
    expect(parallaxUv(d, [0.4, 0.4], { x: 1, y: -1 }, s))
      .toEqual([0.4, 0.4]);
  });
  it("moves near and far in opposite ways, near the more", () => {
    const near = depthOf(() => 1), far = depthOf(() => 0);
    const n = parallaxUv(near, [0.5, 0.5], { x: 1, y: 0 }, s);
    const f = parallaxUv(far, [0.5, 0.5], { x: 1, y: 0 }, s);
    expect(n[0]).toBeCloseTo(0.5 - 0.06 * 0.5, 6);
    expect(f[0]).toBeCloseTo(0.5 + 0.06 * 0.5, 6);
    expect(n[1]).toBe(0.5);
  });
  it("scales with strength and with the pointer", () => {
    const d = depthOf(() => 1);
    const a = parallaxUv(d, [0.5, 0.5], { x: 0.5, y: 0 }, s);
    const b = parallaxUv(d, [0.5, 0.5], { x: 1, y: 0 },
      { ...s, strength: 0.03 });
    expect(a[0]).toBeCloseTo(b[0], 6);
  });
  it("clamps a pointer beyond the edge", () => {
    const d = depthOf(() => 1);
    expect(parallaxUv(d, [0.5, 0.5], { x: 9, y: 0 }, s))
      .toEqual(parallaxUv(d, [0.5, 0.5], { x: 1, y: 0 }, s));
  });
});

describe("renderParallax", () => {
  const block = (x: number, y: number) =>
    x >= 24 && x < 40 && y >= 16 && y < 32;
  const photo = pictureOf((x, y) => block(x, y) ? [1, 1, 1] :
    grey(0.15 + 0.1 * Math.sin(x * 0.7)));
  const depth = depthOf((x, y) => block(x, y) ? 1 : 0);
  const edges = (r: ReturnType<typeof renderParallax>) => {
    let lo = W, hi = 0;
    for (let x = 0; x < W; x++)
      if (r.data[(24 * W + x) * 4]! > 0.9) { lo = Math.min(lo, x);
        hi = Math.max(hi, x); }
    return { lo, hi };
  };
  const travel = 0.06 * 0.5 * W;

  it("is the photo itself when the pointer is still", () => {
    const r = renderParallax(photo, depth, { x: 0, y: 0 },
      { ...s, focus: 0 });
    expect(meanDiff(r, photo)).toBeLessThan(1e-6);
  });
  it("carries the near block's edge with the pointer, by the set amount",
    () => {
    const a = edges(renderParallax(photo, depth, { x: 0, y: 0 }, s));
    const b = edges(renderParallax(photo, depth, { x: 1, y: 0 }, s));
    const c = edges(renderParallax(photo, depth, { x: -1, y: 0 }, s));
    expect(Math.abs(b.hi - a.hi - travel)).toBeLessThan(1);
    expect(Math.abs(a.lo - c.lo - travel)).toBeLessThan(1);
  });
  it("keeps the picture's size and fills every pixel", () => {
    const r = renderParallax(photo, depth, { x: 1, y: 1 }, s);
    expect(r.width).toBe(W);
    expect(r.height).toBe(H);
    for (let i = 3; i < r.data.length; i += 4) expect(r.data[i]).toBe(1);
  });
});
