import { describe, expect, it } from "vitest";
import { holdoutMdl, inHoldout, sampleSizePerArm } from "../src";
import { DEFAULT_GEOGRAPHIES, normalInv, spilloverPairs } from "../src";

describe("audience holdout", () => {
  it("matches the textbook size for 5% to 6%", () => {
    const n = sampleSizePerArm(0.05, 0.2);
    expect(n).toBeGreaterThanOrEqual(8150);
    expect(n).toBeLessThanOrEqual(8170);
  });

  it("finds the smallest lift a 10% holdout can see", () => {
    const l = holdoutMdl({ audienceSize: 200000, baselineRate: 0.05 });
    expect(l).not.toBeNull();
    const need = sampleSizePerArm(0.05, l as number);
    expect(need).toBeLessThanOrEqual(20000);
    expect(need).toBeGreaterThan(19000);
  });

  it("says no when the audience is far too small", () => {
    expect(holdoutMdl({ audienceSize: 100, baselineRate: 0.02 })).toBeNull();
  });

  it("holds out a stable share by hash", () => {
    const ids = Array.from({ length: 20000 }, (_, i) => `c${i}`);
    const held = ids.filter((id) => inHoldout(id, 0.1, "t1"));
    expect(held.length / ids.length).toBeGreaterThan(0.09);
    expect(held.length / ids.length).toBeLessThan(0.11);
    expect(inHoldout("c5", 0.1, "t1")).toBe(inHoldout("c5", 0.1, "t1"));
  });
});

describe("geographies and helpers", () => {
  it("lists seven emirates and six GCC countries", () => {
    expect(DEFAULT_GEOGRAPHIES.filter((g) => g.level === "emirate"))
      .toHaveLength(7);
    expect(DEFAULT_GEOGRAPHIES.filter((g) => g.level === "country"))
      .toHaveLength(6);
  });

  it("flags Dubai and Sharjah as leaking", () => {
    expect(spilloverPairs(["AE-DU"], ["AE-SH", "AE-FU"]))
      .toEqual([["AE-DU", "AE-SH"]]);
  });

  it("inverts the normal curve", () => {
    expect(normalInv(0.975)).toBeCloseTo(1.95996, 4);
    expect(normalInv(0.8)).toBeCloseTo(0.84162, 4);
  });
});
