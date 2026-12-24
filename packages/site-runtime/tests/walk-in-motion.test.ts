import { Object3D, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import type { Leaf } from "../src/walk-in/model";
import { leafMotion } from "../src/walk-in/motion";

const WIDE = 6.8;

/** An outer leaf as the model has it: turned 20 degrees to the middle. */
function outer(side: 1 | -1): Leaf {
  const yaw = -side * (20 * Math.PI) / 180;
  const group = new Object3D();
  group.position.set(side * 7, 0, 0);
  group.rotation.y = yaw;
  const along = (x: number, z: number) =>
    new Vector3(x, 0, z).applyAxisAngle(new Vector3(0, 1, 0), yaw)
      .toArray();
  return { group, turned: group.quaternion.clone(),
    home: group.position.clone(), engraved: false, reveal: () => {},
    surface: { centre: [side * 7, 0, 0], right: along(1, 0),
      up: [0, 1, 0], normal: along(0, 1), width: WIDE, height: 5 },
    recess: 5, open: () => {}, light: () => {} };
}

/** Where the leaf's edge beside the middle one stands, left to right. */
function inner(l: Leaf, side: number): number {
  l.group.updateMatrixWorld(true);
  return new Vector3(-side * WIDE / 2, 0, 0)
    .applyMatrix4(l.group.matrixWorld).x;
}

describe("a chosen outer leaf", () => {
  it.each([1, -1] as const)("keeps clear of the middle one (%i)",
    (side) => {
      const leaf = outer(side);
      const move = leafMotion([leaf], false, false);
      const rest = inner(leaf, side);
      for (let t = 0; t < 120; t++) {
        move(16, { facing: 1, hovered: 0, travelling: null,
          inside: false, middle: false });
      }
      expect(leaf.group.scale.x).toBeGreaterThan(1.03);
      expect(side * (inner(leaf, side) - rest)).toBeGreaterThanOrEqual(0);
    });
});

describe("the arrival", () => {
  const still = { facing: 1, hovered: null, travelling: null,
    inside: false, middle: false };

  it("holds the folded pose a beat, then opens within 1.2 s", () => {
    const leaf = outer(1);
    const move = leafMotion([leaf], false, true);
    const run = (ms: number) => {
      for (let t = 0; t < ms; t += 16) move(16, still);
      return { turn: leaf.group.quaternion.angleTo(leaf.turned),
        drop: -leaf.group.position.y };
    };
    const seen = run(192);
    expect(seen.turn).toBeGreaterThan(0.5);
    expect(seen.drop).toBeGreaterThan(0.6);
    const open = run(1200 - 192);
    expect(open.turn).toBeLessThan(0.03);
    expect(Math.abs(open.drop)).toBeLessThan(0.05);
  });
});
