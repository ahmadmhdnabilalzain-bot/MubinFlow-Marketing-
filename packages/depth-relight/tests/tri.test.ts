// The tri light (a cone), the window light's bars and the order's
// props. Each test fails without the tri kind or the order mapping.
import { describe, expect, it } from "vitest";
import {
  coneMask, lightsOf, packLights, renderScene, toLight, triAxis,
  type Light, type TriLight, type WindowLight,
} from "../src/index";
import { depthOf, grey, meanLum, pictureOf, W, H } from "./helpers";

const white = pictureOf(() => grey(1));
const flat = depthOf(() => 0);
const tri = (o: Partial<TriLight> = {}): TriLight => ({
  kind: "tri", x: 0.5, y: 0.5, z: 0.6, aimX: 0.5, aimY: 0.5, angle: 20,
  edge: 0.2, colour: [1, 1, 1], intensity: 1, radius: 5, ...o });
const base = { ambient: 0.05 };

describe("tri light", () => {
  it("lights inside its cone and not outside", () => {
    const r = renderScene(white, flat, { ...base, lights: [tri()] });
    const inside = meanLum(r, 28, 36, 20, 28);
    const outside = meanLum(r, 0, 6, 0, 6);
    expect(inside).toBeGreaterThan(0.6);
    expect(outside).toBeCloseTo(0.05, 2);
  });
  it("is the same light as a point where the cone is wide open", () => {
    const wide = renderScene(white, flat, { ...base, lights: [
      tri({ angle: 85, edge: 1 })] });
    expect(meanLum(wide, 0, 6, 0, 6)).toBeGreaterThan(0.1);
  });
  it("follows its aim: aimed left, the left is lit and the right is not",
    () => {
      const l = tri({ x: 0.5, aimX: 0.15, angle: 15, edge: 0.3 });
      const r = renderScene(white, flat, { ...base, lights: [l] });
      expect(meanLum(r, 6, 14, 20, 28)).toBeGreaterThan(
        meanLum(r, 50, 58, 20, 28) + 0.3);
    });
  it("fades over its soft edge: a hard rim steps, a soft one ramps", () => {
    const row = (edge: number) => {
      const r = renderScene(white, flat, { ...base, lights: [
        tri({ angle: 30, edge })] });
      return Array.from({ length: W }, (_, x) =>
        meanLum(r, x, x + 1, 22, 26));
    };
    const step = (v: number[]) => Math.max(...v.slice(1).map((a, i) =>
      Math.abs(a - v[i]!)));
    expect(step(row(0.02))).toBeGreaterThan(step(row(1)) * 2);
  });
  it("coneMask is 1 on the axis and 0 behind it", () => {
    const l = tri();
    const axis = triAxis(l, H / W);
    const toward: [number, number, number] = [-axis[0], -axis[1], -axis[2]];
    expect(coneMask(l, toward, H / W)).toBeCloseTo(1, 6);
    expect(coneMask(l, axis, H / W)).toBe(0);
  });
  it("packs for the shader with its axis and cone cosines", () => {
    const p = packLights([tri({ angle: 20, edge: 0.5 })], H / W);
    expect(p.kind[0]).toBe(2);
    expect(p.par[1]).toBeCloseTo(Math.cos(20 * Math.PI / 180), 6);
    expect(p.par[2]).toBeCloseTo(Math.cos(10 * Math.PI / 180), 6);
    expect(Math.hypot(p.axis[0]!, p.axis[1]!, p.axis[2]!)).toBeCloseTo(1, 6);
    expect(toLight(tri(), [0, 0, 0], H / W).dist).toBeGreaterThan(0);
  });
});

describe("window light on a picture", () => {
  const win: WindowLight = { kind: "window", angle: 30, elevation: 45,
    colour: [1, 1, 1], intensity: 1, cols: 4, rows: 3, bar: 0.3 };
  it("puts bars on it: the light varies across the picture", () => {
    const barred = renderScene(white, flat, { ...base, lights: [win] });
    const open = renderScene(white, flat, { ...base,
      lights: [{ ...win, bar: 0 }] });
    const col = (r: typeof barred) => Array.from({ length: W }, (_, x) =>
      meanLum(r, x, x + 1));
    const spread = (v: number[]) => Math.max(...v) - Math.min(...v);
    expect(spread(col(barred))).toBeGreaterThan(0.3);
    expect(spread(col(open))).toBeLessThan(0.02);
  });
});

describe("the order's light props", () => {
  const kinds = (l: Light[]) => l.map((x) => x.kind);
  it("maps point, window and tri", () => {
    expect(kinds(lightsOf({}))).toEqual(["point"]);
    expect(kinds(lightsOf({ light: "window" }))).toEqual(["window"]);
    expect(kinds(lightsOf({ light: "tri", angle: 22 }))).toEqual(["tri"]);
    expect((lightsOf({ light: "tri", angle: 22 })[0] as TriLight).angle)
      .toBe(22);
  });
  it("reads the colour and keeps the old warm light by default", () => {
    expect(lightsOf({ colour: "#ff0000" })[0]!.colour).toEqual([1, 0, 0]);
    expect(lightsOf({})[0]!.colour[0]).toBe(1);
    expect(lightsOf({ colour: "red" })[0]!.colour[2]).toBeCloseTo(0.8, 6);
  });
});
