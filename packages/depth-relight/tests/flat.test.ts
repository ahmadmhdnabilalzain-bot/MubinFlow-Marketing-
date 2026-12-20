// 2D lighting on a flat layer: relief from its own luma or alpha.
import { describe, expect, it } from "vitest";
import { lightFlatLayer, type PointLight } from "../src/index";
import { grey, lum, meanDiff, meanLum, pictureOf, W } from "./helpers";

const light = (x: number, y = 0.4): PointLight => ({ kind: "point",
  x, y, z: 0.12, colour: [1, 1, 1], intensity: 1, radius: 0.8 });
const disc = (x: number, y: number) =>
  Math.hypot(x - 32, y - 24) < 14;
const lumaLayer = pictureOf((x, y) => disc(x, y) ? grey(0.95) :
  grey(0.1));

describe("lightFlatLayer", () => {
  it("lights the edge facing the light and not the other", () => {
    const a = lightFlatLayer(lumaLayer, [light(0.05)],
      { ambient: 0.2, bump: 6, blur: 2 });
    expect(meanLum(a, 18, 24, 20, 28))
      .toBeGreaterThan(meanLum(a, 40, 46, 20, 28) + 0.02);
  });
  it("changes with the light and from the source", () => {
    const o = { ambient: 0.2, bump: 6, blur: 2 };
    const a = lightFlatLayer(lumaLayer, [light(0.05)], o);
    const b = lightFlatLayer(lumaLayer, [light(0.95)], o);
    expect(meanDiff(a, b)).toBeGreaterThan(0.01);
    expect(meanDiff(a, lumaLayer)).toBeGreaterThan(0.01);
  });
  it("can take its relief from the layer's cut-out", () => {
    const badge = pictureOf((x, y) => disc(x, y) ? [0.8, 0.6, 0.2, 1]
      : [0, 0, 0, 0]);
    const o = { ambient: 0.15, bump: 8, blur: 2, heightFrom: "alpha" as const };
    const r = lightFlatLayer(badge, [light(0.1, 0.2)], o);
    const rim = (x: number, y: number) => lum(r, x, y);
    expect(rim(22, 17)).toBeGreaterThan(rim(42, 31));
  });
  it("keeps transparency and the layer's size", () => {
    const badge = pictureOf((x, y) => disc(x, y) ? [0.8, 0.6, 0.2, 1]
      : [0, 0, 0, 0]);
    const r = lightFlatLayer(badge, [light(0.1)],
      { ambient: 0.2, bump: 6, blur: 2, heightFrom: "alpha" });
    expect(r.width).toBe(W);
    expect(r.data[3]).toBe(0);
    expect(r.data[(24 * W + 32) * 4 + 3]).toBe(1);
  });
  it("with no light leaves only the ambient share", () => {
    const r = lightFlatLayer(lumaLayer, [], { ambient: 0.5 });
    expect(r.data[0]).toBeCloseTo(0.05, 5);
  });
});
