import { describe, expect, it } from "vitest";
import { placeRect, sizingProblem, uvAt } from "../src/index";

const cv = { w: 1000, h: 500 };
const photo = { w: 400, h: 400 };

describe("fit, scale and offset", () => {
  it("cover fills the canvas and crops the long side", () => {
    const r = placeRect(photo, cv, { fit: "cover" });
    expect(r).toMatchObject({ cx: 500, cy: 250, w: 1000, h: 1000 });
  });
  it("contain fits inside and leaves the rest", () => {
    const r = placeRect(photo, cv, { fit: "contain" });
    expect(r).toMatchObject({ w: 500, h: 500 });
  });
  it("fill stretches to the canvas", () => {
    expect(placeRect(photo, cv, { fit: "fill" }))
      .toMatchObject({ w: 1000, h: 500 });
  });
  it("none keeps natural pixels, scale multiplies the result", () => {
    expect(placeRect(photo, cv, { fit: "none" }))
      .toMatchObject({ w: 400, h: 400 });
    expect(placeRect(photo, cv, { fit: "none", scale: 0.5 }))
      .toMatchObject({ w: 200, h: 200 });
    expect(placeRect(photo, cv, { fit: "cover", scale: 2 }))
      .toMatchObject({ w: 2000, h: 2000 });
  });
  it("offset moves the centre by a fraction of the canvas", () => {
    const r = placeRect(photo, cv, { fit: "none", offset: [0.1, -0.2] });
    expect(r.cx).toBe(600);
    expect(r.cy).toBe(150);
  });
  it("defaults to cover, centred, unrotated", () => {
    expect(placeRect(photo, cv)).toEqual(placeRect(photo, cv,
      { fit: "cover", scale: 1, offset: [0, 0], rotation: 0 }));
  });
});

describe("which source point sits under a pixel", () => {
  const r = placeRect(photo, cv, { fit: "none" });
  it("the centre is the middle of the source", () => {
    const [u, v] = uvAt(r, 500, 250)!;
    expect(u).toBeCloseTo(0.5); expect(v).toBeCloseTo(0.5);
  });
  it("beyond the source there is nothing", () => {
    expect(uvAt(r, 10, 250)).toBeNull();
    expect(uvAt(r, 500, 10)).toBeNull();
  });
  it("cover reaches every pixel of the canvas", () => {
    const c = placeRect(photo, cv, { fit: "cover" });
    for (const [x, y] of [[0, 0], [999, 0], [0, 499], [999, 499]])
      expect(uvAt(c, x!, y!)).not.toBeNull();
  });
  it("a quarter turn moves the source's top to the right", () => {
    const q = placeRect(photo, cv, { fit: "none", rotation: 90 });
    // the source's top-centre (u .5, v 0) lands to the right of centre
    const [u, v] = uvAt(q, 500 + 190, 250)!;
    expect(u).toBeCloseTo(0.5, 1); expect(v).toBeCloseTo(0.025, 1);
  });
});

describe("sizing refusals", () => {
  it("names the bad part", () => {
    expect(sizingProblem({ scale: 0 })).toMatch(/scale/);
    expect(sizingProblem({ fit: "stretch" as never })).toMatch(/fit/);
    expect(sizingProblem({ offset: [0, Infinity] })).toMatch(/offset/);
    expect(sizingProblem({ rotation: NaN })).toMatch(/rotation/);
    expect(sizingProblem({ fit: "cover", scale: 1.5 })).toBeNull();
    expect(sizingProblem(undefined)).toBeNull();
  });
});
