// The renderer: the picture lands on the sheet, three looks, and a
// video texture that changes by time.
import { describe, expect, it } from "vitest";
import { createCloth, renderCloth, settle, textureAt } from "../src/index";
import type { RenderOptions } from "../src/index";
import { banner, covered, meanDiff } from "./helpers";

const o: RenderOptions = { width: 288, height: 192, look: "solid" };
const BG = [0.93, 0.92, 0.9] as const;
const sheet = () => {
  const c = createCloth({ cols: 17, rows: 11, width: 240, height: 160,
    pins: "top", wind: { x: 120, z: 260 } });
  settle(c, 2.5);
  return c;
};

describe("a picture on the sheet", () => {
  it("covers part of the view and leaves the rest as background", () => {
    const f = covered(renderCloth(sheet(), banner(), o), BG);
    expect(f).toBeGreaterThan(0.4);
    expect(f).toBeLessThan(0.97);
  });
  it("shows the picture's own colours, not a flat fill", () => {
    const flat = renderCloth(createCloth({ cols: 9, rows: 7, width: 240,
      height: 160, pins: "top" }), banner(), o);
    const at = (px: number, py: number) => Array.from(flat.data.slice(
      (py * flat.width + px) * 4, (py * flat.width + px) * 4 + 3));
    const left = at(60, 40), right = at(110, 40);
    expect(Math.abs(left[0]! - right[0]!)).toBeGreaterThan(0.05);
  });
  it("is deterministic for the same sheet", () => {
    const c = sheet();
    expect(meanDiff(renderCloth(c, banner(), o),
      renderCloth(c, banner(), o))).toBe(0);
  });
});

describe("looks", () => {
  const c = sheet(), img = banner();
  const solid = renderCloth(c, img, o);
  const wire = renderCloth(c, img, { ...o, look: "wireframe" });
  const glass = renderCloth(c, img, { ...o, look: "glass" });
  it("make three different pictures", () => {
    expect(meanDiff(solid, wire)).toBeGreaterThan(0.02);
    expect(meanDiff(solid, glass)).toBeGreaterThan(0.02);
    expect(meanDiff(wire, glass)).toBeGreaterThan(0.01);
  });
  it("wireframe draws the wire colour along the grid", () => {
    const w = renderCloth(c, img, { ...o, look: "wireframe",
      wire: [0, 0, 1] });
    let blue = 0;
    for (let i = 0; i < w.data.length; i += 4)
      if (w.data[i + 2]! === 1 && w.data[i]! === 0) blue++;
    expect(blue).toBeGreaterThan(300);
  });
  it("glass lets the background show through the picture", () => {
    const dark = renderCloth(c, img, { ...o, look: "glass",
      background: [0, 0, 0] });
    const light = renderCloth(c, img, { ...o, look: "glass",
      background: [1, 1, 1] });
    expect(meanDiff(dark, light)).toBeGreaterThan(0.1);
    const s1 = renderCloth(c, img, { ...o, background: [0, 0, 0] });
    const s2 = renderCloth(c, img, { ...o, background: [1, 1, 1] });
    const inside = (a: typeof s1, b: typeof s1) => {
      const i = (96 * a.width + 100) * 4;
      return Math.abs(a.data[i]! - b.data[i]!);
    };
    expect(inside(renderCloth(c, img, { ...o, look: "glass",
      background: [0, 0, 0] }), renderCloth(c, img, { ...o, look: "glass",
      background: [1, 1, 1] }))).toBeGreaterThan(0.2);
    expect(inside(s1, s2)).toBeLessThan(0.01);
  });
  it("folds darken the solid look where the sheet turns away", () => {
    const flat = createCloth({ cols: 17, rows: 11, width: 240,
      height: 160, pins: "corners" });
    const lit = renderCloth(flat, img, o);
    expect(meanDiff(lit, solid)).toBeGreaterThan(0.01);
  });
});

describe("a video texture", () => {
  it("reads the frame for the time it is drawn at", () => {
    const frames = (t: number) => banner(96, 48, Math.floor(t * 20));
    const c = sheet();
    const a = renderCloth(c, frames, o, 0);
    const b = renderCloth(c, frames, o, 1);
    expect(meanDiff(a, b)).toBeGreaterThan(0.02);
    expect(textureAt(frames, 1)).not.toBe(textureAt(frames, 0));
  });
  it("takes a still picture as it is", () => {
    const img = banner();
    expect(textureAt(img, 5)).toBe(img);
  });
});
