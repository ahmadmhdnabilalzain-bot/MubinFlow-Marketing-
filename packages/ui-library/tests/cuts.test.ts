// Where the judged pictures are cut (w-ui-floor): at the start of a
// component, so no screen cuts one through, and no screen is taller
// than the limit unless one component is.
import { describe, expect, it } from "vitest";
import { cutsAt } from "../scripts/shoot-family";

describe("cutsAt", () => {
  it("cuts at component starts and never past the limit", () => {
    const c = cutsAt([0, 400, 900, 1500, 2300, 3000], 3600, 1800, 6);
    expect(c).toEqual([0, 1500, 3000, 3600]);
    for (let i = 1; i < c.length; i++) {
      expect(c[i]! - c[i - 1]!).toBeLessThanOrEqual(1800);
    }
  });
  it("cuts a component taller than the limit where it must", () => {
    expect(cutsAt([0, 100], 5000, 1800, 6)).toEqual([0, 1800, 3600, 5000]);
  });
  it("gives one screen when the page is short", () => {
    expect(cutsAt([0, 300], 1000, 1800, 6)).toEqual([0, 1000]);
  });
  it("stops at the limit and takes the rest in the last screen", () => {
    const c = cutsAt([0, 1500, 3000, 4500, 6000], 9000, 1800, 3);
    expect(c.length - 1).toBe(3);
    expect(c.at(-1)).toBe(9000);
  });
});
