import { describe, expect, it } from "vitest";
import { cameraAt, mirror, pathPoint, type Vec3 } from "../src/path";

const PTS: Vec3[] = [[0, 0, 10], [2, 1, 0], [-2, 1, -10], [0, 0, -20]];
const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1],
  a[2] - b[2]);

describe("camera path", () => {
  it("passes through its first and last points", () => {
    expect(dist(pathPoint(PTS, 0), PTS[0]!)).toBeLessThan(1e-9);
    expect(dist(pathPoint(PTS, 1), PTS[3]!)).toBeLessThan(1e-9);
  });
  it("clamps progress outside 0..1", () => {
    expect(pathPoint(PTS, -4)).toEqual(pathPoint(PTS, 0));
    expect(pathPoint(PTS, 9)).toEqual(pathPoint(PTS, 1));
  });
  it("moves smoothly: a small step is a small move", () => {
    let worst = 0;
    for (let i = 0; i < 100; i++)
      worst = Math.max(worst, dist(pathPoint(PTS, i / 100),
        pathPoint(PTS, (i + 1) / 100)));
    expect(worst).toBeLessThan(0.6);
  });
  it("mirrors the sideways axis for right-to-left pages", () => {
    const spec = { points: PTS, look: PTS };
    const a = cameraAt(spec, 0.4, false), b = cameraAt(spec, 0.4, true);
    expect(b.position[0]).toBeCloseTo(-a.position[0]);
    expect(b.position[2]).toBeCloseTo(a.position[2]);
    expect(mirror([1, 2, 3], true)).toEqual([-1, 2, 3]);
  });
  it("needs two points", () => {
    expect(() => pathPoint([[0, 0, 0]], 0.5)).toThrow(/two points/);
  });
});
