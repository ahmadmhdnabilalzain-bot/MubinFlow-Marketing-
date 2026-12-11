import { describe, expect, it } from "vitest";
import { compileScene } from "../src/render/job";
import { packshotSet, turntable } from "../src/render/sets";
import { SpecError, type ObjectSpec } from "../src/render/spec";
import { bounds } from "../src/render/mesh";
import { validateScene } from "../src/render/validate";

const box: ObjectSpec = { id: "box", material: { color: "#aa3322" },
  product: { kind: "box", widthMm: 100, depthMm: 60, heightMm: 150 } };

describe("scene spec to job", () => {
  it("places a grounded product on the floor, centred", () => {
    const job = compileScene(packshotSet({ object: box }));
    const o = job.objects[0]!;
    if (o.kind !== "mesh") throw new Error("expected a mesh");
    const b = bounds(o.mesh.vertices);
    expect(b.min[2]).toBeCloseTo(0, 6);
    expect(b.center[0]).toBeCloseTo(0, 6);
    expect(job.subject.center[2]).toBeCloseTo(0.075, 6);
    expect(job.poses).toHaveLength(8);
  });

  it("is deterministic: the same spec gives the same job", () => {
    const a = JSON.stringify(compileScene(turntable({ object: box })));
    const b = JSON.stringify(compileScene(turntable({ object: box })));
    expect(a).toBe(b);
  });

  it("a turntable of 36 frames makes 36 poses", () => {
    expect(compileScene(turntable({ object: box }, 36)).poses)
      .toHaveLength(36);
  });

  it("moves and scales an object where asked", () => {
    const spec = packshotSet({ object: { ...box, transform: {
      position: [0.5, 0, 0], scale: 2, rotationDeg: [0, 0, 90] } } });
    const o = compileScene(spec).objects[0]!;
    if (o.kind !== "mesh") throw new Error("expected a mesh");
    const b = bounds(o.mesh.vertices);
    expect(b.center[0]).toBeCloseTo(0.5, 6);
    expect(b.size[0]).toBeCloseTo(0.12, 6); // 60 mm turned, doubled
    expect(b.size[1]).toBeCloseTo(0.2, 6);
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
