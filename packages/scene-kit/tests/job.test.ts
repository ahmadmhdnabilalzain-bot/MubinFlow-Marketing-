import { describe, expect, it } from "vitest";
import { compileScene, type ModelBounds } from "../src/render/job";
import { packshotSet, turntable } from "../src/render/sets";
import { SpecError, type ObjectSpec } from "../src/render/spec";
import { validateScene } from "../src/render/validate";

// A model file of 100 x 60 x 150 mm, standing on z = 0.
const box: ObjectSpec = { id: "box", material: { color: "#aa3322" },
  model: "box.glb" };
const mb = { "box.glb": { min: [-0.05, -0.03, 0], max: [0.05, 0.03, 0.15],
  size: [0.1, 0.06, 0.15], center: [0, 0, 0.075] } } satisfies ModelBounds;

describe("scene spec to job", () => {
  it("places a grounded model on the floor, centred", () => {
    const job = compileScene(packshotSet({ object: box }), mb);
    const o = job.objects[0]!;
    if (o.kind !== "model") throw new Error("expected a model");
    expect(o.offset).toEqual([0, 0, 0]);
    expect(job.subject.center[0]).toBeCloseTo(0, 6);
    expect(job.subject.center[2]).toBeCloseTo(0.075, 6);
    expect(job.poses).toHaveLength(8);
  });

  it("is deterministic: the same spec gives the same job", () => {
    const a = JSON.stringify(compileScene(turntable({ object: box }), mb));
    const b = JSON.stringify(compileScene(turntable({ object: box }), mb));
    expect(a).toBe(b);
  });

  it("a turntable of 36 frames makes 36 poses", () => {
    expect(compileScene(turntable({ object: box }, 36), mb).poses)
      .toHaveLength(36);
  });

  it("moves and scales an object where asked", () => {
    const spec = packshotSet({ object: { ...box, transform: {
      position: [0.5, 0, 0], scale: 2, rotationDeg: [0, 0, 90] } } });
    const got = compileScene(spec, mb).subject;
    expect(got.center[0]).toBeCloseTo(0.5, 6);
    // 60 mm turned to x and 100 mm to y, doubled: 120 x 200 x 300
    expect(got.radius).toBeCloseTo(Math.hypot(0.12, 0.2, 0.3) / 2, 5);
  });

  it("says every problem at once", () => {
    const bad = { ...packshotSet({ object: box }),
      canvas: { width: 3840, height: 2160 }, objects: [] };
    try {
      validateScene(bad);
      throw new Error("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(SpecError);
      expect((e as SpecError).problems.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("needs model bounds before a model can be framed", () => {
    const spec = packshotSet({ object: { id: "m", model: "a.glb" } });
    expect(() => compileScene(spec)).toThrow(/inspect first/);
    const job = compileScene(spec, { "a.glb": { min: [-1, -1, 0],
      max: [1, 1, 2], size: [2, 2, 2], center: [0, 0, 1] } });
    expect(job.subject.radius).toBeCloseTo(Math.sqrt(12) / 2, 5);
  });
});
