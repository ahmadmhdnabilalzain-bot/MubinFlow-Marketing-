import { describe, expect, it } from "vitest";
import { expandViews, fitDistance } from "../src/render/cameras";
import { len, sub } from "../src/render/vec";

const subject = { center: [0, 0, 0.1] as [number, number, number],
  radius: 0.12 };

describe("camera views", () => {
  it("orbit puts every camera at one distance, looking at the subject", () => {
    const poses = expandViews([{ type: "orbit", count: 12,
      elevationDeg: 20 }], subject, 30, 1.25);
    expect(poses).toHaveLength(12);
    const d = fitDistance(0.12, 30, 1.25);
    for (const p of poses) {
      expect(len(sub(p.position, subject.center))).toBeCloseTo(d, 4);
      expect(p.lookAt).toEqual(subject.center);
    }
    expect(poses[0]!.position[1]).toBeLessThan(0); // starts at the front
  });

  it("packshot gives the named angles in order", () => {
    const poses = expandViews([{ type: "packshot",
      preset: ["front", "back", "top"] }], subject, 30, 1.25);
    expect(poses.map((p) => p.label)).toEqual(["front", "back", "top"]);
    expect(poses[1]!.position[1]).toBeGreaterThan(0);
    expect(poses[2]!.position[2]).toBeGreaterThan(subject.center[2] + 0.2);
  });

  it("spiral climbs from one elevation to another", () => {
    const poses = expandViews([{ type: "spiral", count: 5, fromDeg: 0,
      toDeg: 60, turns: 1 }], subject, 30, 1.25);
    expect(poses[4]!.position[2]).toBeGreaterThan(poses[0]!.position[2]);
  });

  it("a fixed pose passes through unchanged", () => {
    const pose = { position: [1, 2, 3] as [number, number, number],
      lookAt: [0, 0, 0] as [number, number, number], label: "mine" };
    expect(expandViews([{ type: "pose", pose }], subject, 30, 1))
      .toEqual([pose]);
  });

  it("random views repeat for a seed and differ between seeds", () => {
    const v = (seed: number) => expandViews([{ type: "random", count: 6,
      seed, elevationDeg: [5, 40] }], subject, 30, 1.25);
    expect(v(7)).toEqual(v(7));
    expect(v(7)).not.toEqual(v(8));
    for (const p of v(7)) {
      expect(p.position[2]).toBeGreaterThan(subject.center[2]);
    }
  });
});
