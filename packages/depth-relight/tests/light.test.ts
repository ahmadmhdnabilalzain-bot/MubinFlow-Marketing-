// Point light, window light, normals and cast shadow from a depth map.
import { describe, expect, it } from "vitest";
import {
  normalAt, renderScene, shadowMap, windowMask,
  type Light, type PointLight, type WindowLight,
} from "../src/index";
import { depthOf, grey, meanLum, pictureOf, W, H } from "./helpers";

const white = pictureOf(() => grey(1));
const dome = depthOf((x, y) => Math.max(0,
  1 - Math.hypot(x - 32, y - 24) / 20));
const point = (o: Partial<PointLight> = {}): PointLight => ({
  kind: "point", x: 0.5, y: 0.5, z: 0.5, colour: [1, 1, 1],
  intensity: 1, radius: 0.6, ...o });
const win = (o: Partial<WindowLight> = {}): WindowLight => ({
  kind: "window", angle: 30, elevation: 40, colour: [1, 1, 1],
  intensity: 1, cols: 3, rows: 2, bar: 0.25, ...o });
const base = { ambient: 0.2 };

describe("normalAt", () => {
  it("is straight up on flat ground", () => {
    const n = normalAt(depthOf(() => 0.3), [0.5, 0.5], {});
    expect(n[0]).toBeCloseTo(0, 6);
    expect(n[1]).toBeCloseTo(0, 6);
    expect(n[2]).toBeCloseTo(1, 6);
  });
  it("leans away from a rise", () => {
    const ramp = depthOf((x) => x / (W - 1));
    const n = normalAt(ramp, [0.5, 0.5], {});
    expect(n[0]).toBeLessThan(-0.05);
    expect(Math.hypot(...n)).toBeCloseTo(1, 6);
  });
});

describe("point light", () => {
  it("is brighter on the side the light is on", () => {
    const left = renderScene(white, dome,
      { ...base, lights: [point({ x: 0.1, z: 0.25 })] });
    const right = renderScene(white, dome,
      { ...base, lights: [point({ x: 0.9, z: 0.25 })] });
    expect(meanLum(left, 20, 32, 14, 34))
      .toBeGreaterThan(meanLum(left, 32, 44, 14, 34) + 0.03);
    expect(meanLum(right, 32, 44, 14, 34))
      .toBeGreaterThan(meanLum(right, 20, 32, 14, 34) + 0.03);
  });
  it("falls off with distance", () => {
    const r = renderScene(white, depthOf(() => 0),
      { ...base, lights: [point({ x: 0.1, y: 0.5, z: 0.2,
        radius: 0.2 })] });
    expect(meanLum(r, 0, 8)).toBeGreaterThan(meanLum(r, 56, 64) + 0.2);
  });
  it("tints with its colour", () => {
    const r = renderScene(white, dome,
      { ...base, lights: [point({ colour: [1, 0.1, 0.1] })] });
    const i = (24 * W + 32) * 4;
    expect(r.data[i]!).toBeGreaterThan(r.data[i + 2]! + 0.2);
  });
  it("with no light leaves only the ambient share", () => {
    const r = renderScene(white, dome, { ambient: 0.3, lights: [] });
    expect(r.data[0]).toBeCloseTo(0.3, 6);
  });
  it("keeps the photo's own alpha", () => {
    const p = pictureOf(() => [1, 1, 1, 0.4]);
    const r = renderScene(p, dome, { ...base, lights: [point()] });
    expect(r.data[3]).toBeCloseTo(0.4, 6);
  });
});

describe("window light", () => {
  const flat = depthOf(() => 0);
  const spread = (r: ReturnType<typeof renderScene>) => {
    const v: number[] = [];
    for (let y = 0; y < H; y += 2)
      for (let x = 0; x < W; x += 2) v.push(r.data[(y * W + x) * 4]!);
    return Math.max(...v) - Math.min(...v);
  };
  it("throws the frame's panes and bars on the picture", () => {
    const r = renderScene(white, flat, { ...base, lights: [win()] });
    expect(spread(r)).toBeGreaterThan(0.4);
  });
  it("is an even wash with no bars", () => {
    const r = renderScene(white, flat,
      { ...base, lights: [win({ bar: 0 })] });
    expect(spread(r)).toBeLessThan(0.02);
  });
  it("shifts its pattern with the height of what it falls on", () => {
    const w = win({ angle: 0, elevation: 25 });
    const lo = windowMask(w, [0.4, 0.3], 0, 0.75);
    const seen = [0.02, 0.05, 0.1].map((h) =>
      windowMask(w, [0.4, 0.3], h, 0.75));
    expect(seen.some((m) => Math.abs(m - lo) > 0.2)).toBe(true);
  });
});

describe("shadowMap (cast from the depth map)", () => {
  const block = (x: number, y: number) =>
    x >= 28 && x < 36 && y >= 20 && y < 28;
  const world = depthOf((x, y) => block(x, y) ? 1 : 0);
  const row = (m: Float32Array, y: number) =>
    Array.from({ length: W }, (_, x) => m[y * W + x]!);
  const low: Light = point({ x: 0.97, y: 0.5, z: 0.06, radius: 5 });
  const mid = point({ x: 0.97, y: 0.5, z: 0.3, radius: 5 });

  it("falls on the far side of a block from a low light", () => {
    const m = shadowMap(world, low, { heightScale: 0.12 });
    const r = row(m, 24);
    expect(r[24]!).toBeLessThan(0.2);
    expect(r[8]!).toBeLessThan(0.5);
    expect(r[44]!).toBeGreaterThan(0.9);
    expect(row(m, 4)[24]!).toBeGreaterThan(0.9);
  });
  it("is longer when the light is lower", () => {
    const len = (z: number) => row(shadowMap(world,
      point({ x: 0.97, y: 0.5, z, radius: 5 }), {}), 24)
      .filter((v) => v < 0.5).length;
    expect(len(0.15)).toBeGreaterThan(len(0.4));
    expect(len(0.4)).toBeGreaterThan(len(1.2));
  });
  it("is gone with the light straight overhead", () => {
    const m = shadowMap(world, point({ x: 0.5, y: 0.5, z: 5,
      radius: 9 }), {});
    expect(row(m, 24)[22]!).toBeGreaterThan(0.9);
  });
  it("darkens the picture where it falls", () => {
    const r = renderScene(white, world,
      { ...base, lights: [mid] });
    expect(meanLum(r, 22, 27, 21, 27))
      .toBeLessThan(meanLum(r, 40, 45, 21, 27) - 0.2);
  });
  it("is cast by a window light too", () => {
    const m = shadowMap(world, win({ angle: 0, elevation: 12 }), {});
    expect(row(m, 24)[24]!).toBeLessThan(0.3);
  });
});
