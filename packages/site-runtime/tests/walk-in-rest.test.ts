import { describe, expect, it } from "vitest";
import { projectPoint } from "../src/walk-in/pose";
import { restCamera } from "../src/walk-in/rest";
import type { View } from "../src/walk-in/model";

const view = { box: [0, 0, 23, 12], fov: 30 } as unknown as View;

describe("a phone at rest", () => {
  it("centres a side panel, deep as it is, and shows it large", () => {
    const window = { width: 390, height: 844 };
    const slot = { x: 0, y: 340, w: 390, h: 440 };
    const at = restCamera(true, view);
    // a turned leaf, its screen resting at x -7. `centre` is where the
    // screen comes to on the walk in, 1.42 out along the leaf's facing
    const out = [0.34, 0, 0.94] as const;
    const leaf = {
      centre: [-7 + out[0] * 1.42, 0, out[2] * 1.42] as
        [number, number, number],
      right: [0.94, 0, -0.34] as [number, number, number],
      up: [0, 1, 0] as [number, number, number],
      normal: [...out] as [number, number, number],
      // as wide as the product page's shape; the screen itself is 6.25
      width: 8.7, height: 5.44 };
    const pose = at(slot, window, leaf);
    const seen = (dx: number) => projectPoint([-7 + dx, 0, 0], pose, window,
      view.fov)[0];
    // a little off the middle, towards the next one
    expect(seen(0)).toBeLessThan(175);
    const screen = seen(6.25 / 2) - seen(-6.25 / 2);
    expect(screen).toBeGreaterThan(250);
    // the next panel (0.8 beyond this screen) shows a fifth of itself
    expect(seen(6.25 / 2 + 0.8 + 1.1)).toBeLessThan(390);
    expect(seen(-6.25 / 2)).toBeGreaterThan(0);
  });
});
