// The `model` render mode: a GLB from a shot, nothing else.
import { describe, expect, it } from "vitest";
import {
  MARKETING_MODEL_LIMITS, MARKETING_RENDER_LIMITS,
  MarketingMediaRenderInput, MarketingRenderMeasures, MarketingRenderMode,
  MarketingRenderOutput,
} from "../src";

const base = { piece: "k1", route: "shot", source: "{}", mode: "model" };
const parse = (o: object) => MarketingMediaRenderInput.safeParse(o);

describe("render mode model", () => {
  it("is one of the modes, with its own bounds", () => {
    expect(MarketingRenderMode.options).toContain("model");
    expect(MARKETING_RENDER_LIMITS.perTask.model).toBe(3);
    expect(MARKETING_RENDER_LIMITS.perPiece.model).toBe(9);
  });
  it("has the limits a web page can load", () => {
    expect(MARKETING_MODEL_LIMITS).toEqual({ maxBytes: 20 * 1024 * 1024,
      maxTriangles: 500_000, maxTexturePx: 2048 });
  });
  it("is allowed for the shot route only", () => {
    expect(parse(base).success).toBe(true);
    for (const route of ["scene", "composition"]) {
      expect(parse({ ...base, route }).success, route).toBe(false);
    }
  });
  it("takes no times, as a draft or a final takes none", () => {
    expect(parse({ ...base, times: [0] }).success).toBe(false);
  });
});

describe("the facts of a model", () => {
  const model = { triangles: 10, materials: 1, bytes: 99, draco: true,
    bounds: { min: [0, 0, 0], max: [1, 1, 1] } };
  const measures = { framesWritten: 0, jumpsAtMs: [], blockedData: [] };
  it("ride in the measures and in a whole answer", () => {
    expect(MarketingRenderMeasures.safeParse(
      { ...measures, model }).success).toBe(true);
    expect(MarketingRenderOutput.safeParse({ frames: [],
      file: "demo-bakery/media/m.glb",
      measures: { ...measures, model } }).success).toBe(true);
  });
  it("refuse a count that is not a whole number or a box with no max",
    () => {
      for (const bad of [{ ...model, triangles: 1.5 },
        { ...model, triangles: -1 },
        { ...model, bounds: { min: [0, 0, 0] } },
        { ...model, extra: 1 }]) {
        expect(MarketingRenderMeasures.safeParse(
          { ...measures, model: bad }).success).toBe(false);
      }
    });
});

describe("a frame set", () => {
  const draw = { piece: "p1", route: "shot", source: "{}", mode: "frames" };
  it("is asked of a shot only", () => {
    expect(MarketingMediaRenderInput.safeParse(draw).success).toBe(true);
    expect(MarketingMediaRenderInput.safeParse(
      { ...draw, route: "scene" }).success).toBe(false);
  });
});
