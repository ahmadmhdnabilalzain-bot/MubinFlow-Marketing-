import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { createRig, DEFAULT_RIG, engineReady, MAX_THROW, STEP,
  type Rig } from "./rig";

let rig: Rig | undefined;
beforeAll(engineReady);
afterEach(() => { rig?.dispose(); rig = undefined; });

// Seconds until the badge has stayed settled for half a second.
function settleTime(r: Rig, limit: number): number {
  let still = 0;
  for (let t = 0; t < limit; t += STEP) {
    r.step();
    still = r.settled() ? still + STEP : 0;
    if (still >= 0.5) return t + STEP - 0.5;
  }
  return Infinity;
}

describe("rope length", () => {
  it("hangs at its length, within 2 per cent", () => {
    rig = createRig();
    rig.stepFor(4);
    const L = rig.opts.length;
    expect(Math.abs(rig.ropeLength() - L) / L).toBeLessThan(0.02);
  });

  it("never stretches past 2 per cent in a hard throw", () => {
    rig = createRig();
    const L = rig.opts.length;
    let worst = 0;
    rig.grab(0, -1.6);
    for (let i = 0; i < 90; i++) rig.step();
    rig.drag(1.5, -0.2);
    for (let i = 0; i < 40; i++) {
      rig.step();
      worst = Math.max(worst, rig.ropeLength());
    }
    rig.throwAt(40, 25);
    for (let i = 0; i < 600; i++) {
      rig.step();
      worst = Math.max(worst, rig.ropeLength());
    }
    expect(worst / L).toBeLessThan(1.02);
  });

  it("pulls from a fixed anchor: the top never leaves the rope", () => {
    rig = createRig();
    rig.grab(2, 3);                    // a target far beyond the rope
    rig.stepFor(2);
    const top = rig.ropePoints()[0]!;
    expect(top).toEqual({ x: 0, y: 0 });
    expect(Math.hypot(rig.pose().x, rig.pose().y))
      .toBeLessThan(rig.opts.length * 1.02 + rig.opts.badgeHalf.h * 2);
  });
});

describe("settling", () => {
  it("settles in under six seconds after a throw", () => {
    rig = createRig();
    rig.grab(0, -1.6);
    rig.stepFor(0.5);
    rig.drag(1.0, -1.1);
    rig.stepFor(0.3);
    rig.throwAt(7, 2);
    expect(settleTime(rig, 6)).toBeLessThan(6);
  });

  it("ends hanging straight down under the anchor", () => {
    rig = createRig();
    rig.throwAt(6, 1);
    rig.stepFor(8);
    expect(Math.abs(rig.pose().x)).toBeLessThan(0.02);
    expect(rig.pose().y).toBeLessThan(-rig.opts.length);
  });

  it("caps a throw's speed", () => {
    rig = createRig();
    rig.throwAt(500, 500);
    expect(rig.speed()).toBeLessThan(MAX_THROW + 1);
  });
});

describe("the box", () => {
  it("keeps a hard throw inside the side walls", () => {
    rig = createRig({ ...DEFAULT_RIG, bounds: 0.9 });
    rig.throwAt(40, 3);
    let far = 0;
    for (let i = 0; i < 600; i++) {
      rig.step();
      far = Math.max(far, Math.abs(rig.pose().x));
    }
    expect(far).toBeLessThan(0.9);
  });
});

describe("dragging", () => {
  it("follows the pointer while held and swings back on release", () => {
    rig = createRig();
    rig.grab(0, -1.5);
    rig.drag(0.7, -1.2);
    rig.stepFor(1.5);
    expect(rig.dragging).toBe(true);
    expect(rig.pose().x).toBeGreaterThan(0.45);
    rig.release();
    expect(rig.dragging).toBe(false);
    rig.stepFor(0.4);
    expect(rig.pose().x).toBeLessThan(0.7);
  });

  it("a sideways throw turns the badge about its own axis", () => {
    rig = createRig();
    rig.throwAt(5, 0);
    rig.stepFor(0.3);
    expect(Math.abs(rig.pose().yaw)).toBeGreaterThan(0.05);
  });
});
