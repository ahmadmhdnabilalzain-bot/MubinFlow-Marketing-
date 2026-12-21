import { describe, expect, it } from "vitest";
import { FlashGovernor } from "./flash";

describe("FlashGovernor", () => {
  it("never lets three flashes into any one second", () => {
    const g = new FlashGovernor();
    const taken: number[] = [];
    for (let t = 0; t < 30000; t += 10) if (g.allow(t)) taken.push(t);
    for (const t of taken) {
      const n = taken.filter((u) => u >= t && u < t + 1000).length;
      expect(n).toBeLessThan(3);
    }
    expect(taken.length).toBeGreaterThan(30);
  });
  it("lets a slow strike through at once", () => {
    const g = new FlashGovernor();
    expect(g.allow(0)).toBe(true);
    expect(g.allow(1500)).toBe(true);
  });
  it("cannot be set above the safe rate", () => {
    const g = new FlashGovernor(9);
    const n = [0, 1, 2, 3, 4].filter((t) => g.allow(t)).length;
    expect(n).toBe(2);
  });
});
