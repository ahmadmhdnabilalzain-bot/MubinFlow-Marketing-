import { describe, expect, it } from "vitest";
import { DEFAULT_FORCE, LOOP_SECONDS, MAX_FORCE, MAX_SPEED, homeAt,
  makeBlobs, pointerForce, stepBlobs, toSpace } from "./sim";

const P = (x: number, y: number) => ({ x, y, active: true });

describe("pointer force is bounded", () => {
  it("never exceeds the cap, at any distance or strength", () => {
    for (let i = 0; i < 400; i++) {
      const x = Math.sin(i * 1.7) * 3, y = Math.cos(i * 2.3) * 3;
      for (const strength of [1, 5, 500, 1e9]) {
        const [fx, fy] = pointerForce(x, y, P(0.01, -0.02),
          { radius: 0.7, strength, max: MAX_FORCE });
        expect(Math.hypot(fx, fy)).toBeLessThanOrEqual(MAX_FORCE + 1e-9);
      }
    }
  });
  it("is zero outside the radius, with no pointer and on a bad pointer", () => {
    expect(pointerForce(2, 2, P(0, 0))).toEqual([0, 0]);
    expect(pointerForce(0.1, 0, { x: 0, y: 0, active: false }))
      .toEqual([0, 0]);
    expect(pointerForce(0, 0, P(NaN, 0))).toEqual([0, 0]);
    expect(pointerForce(0, 0, P(0, 0))).toEqual([0, 0]);
  });
  it("pushes away from the pointer", () => {
    const [fx] = pointerForce(0.2, 0, P(0, 0), DEFAULT_FORCE);
    expect(fx).toBeGreaterThan(0);
  });
  it("a violent pointer and a huge frame cannot fling a blob", () => {
    const blobs = makeBlobs(3, 6, 1.8);
    for (let i = 0; i < 600; i++) {
      const b = blobs[i % blobs.length]!;
      stepBlobs(blobs, i / 30, i % 7 === 0 ? 5 : 1 / 30, 1.8,
        P(b.x + 0.01, b.y), { radius: 0.7, strength: 1e6, max: 1e6 });
    }
    for (const b of blobs) {
      expect(Math.hypot(b.vx, b.vy)).toBeLessThanOrEqual(MAX_SPEED + 1e-9);
      expect(Math.abs(b.x)).toBeLessThanOrEqual(1.8);
      expect(Math.abs(b.y)).toBeLessThanOrEqual(1);
      expect(Number.isFinite(b.x + b.y)).toBe(true);
    }
  });
});

describe("blobs", () => {
  it("are the same for the same seed and differ for another", () => {
    expect(makeBlobs(5, 6, 1.7)).toEqual(makeBlobs(5, 6, 1.7));
    expect(makeBlobs(5, 6, 1.7)).not.toEqual(makeBlobs(6, 6, 1.7));
  });
  it("keep the count between 3 and 8", () => {
    expect(makeBlobs(1, 0, 1)).toHaveLength(3);
    expect(makeBlobs(1, 99, 1)).toHaveLength(8);
  });
  it("loop: the place at 12 s is the place at 0 s", () => {
    for (const b of makeBlobs(2, 6, 1.7)) {
      const a = homeAt(b, 0.7), c = homeAt(b, 0.7 + LOOP_SECONDS);
      expect(c[0]).toBeCloseTo(a[0], 9);
      expect(c[1]).toBeCloseTo(a[1], 9);
    }
  });
  it("map the pointer into the shader's space", () => {
    expect(toSpace(720, 450, 1440, 900)).toEqual([0, -0]);
    const [x, y] = toSpace(1440, 0, 1440, 900);
    expect(x).toBeCloseTo(1.6); expect(y).toBeCloseTo(1);
  });
});
