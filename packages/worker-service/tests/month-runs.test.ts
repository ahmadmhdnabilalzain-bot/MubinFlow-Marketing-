import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { expectedRuns, maxRunsFor, MONTH_MAX_RUNS, PACKAGE_2_PIECES,
  worstRuns } from "../src/month-runs";
import { SERVICE_DEFAULTS } from "../src/settings";

const org = JSON.parse(fs.readFileSync(new URL("../../../org/packages.json",
  import.meta.url), "utf8")) as { packages: { id: string;
  piecesPerMonth: number }[] };

describe("the runs a month needs (W-CAPACITY round 2)", () => {
  it("is bound to the pieces the packages really have", () => {
    const two = org.packages.find((p) => p.id === "social-package-2")!;
    expect(PACKAGE_2_PIECES).toBe(two.piecesPerMonth);
  });

  it("the old bound of 100 does not hold a package 2 month at worst", () => {
    expect(expectedRuns(PACKAGE_2_PIECES)).toBeGreaterThan(50);
    expect(worstRuns(PACKAGE_2_PIECES)).toBeGreaterThan(100);
    expect(worstRuns(PACKAGE_2_PIECES)).toBe(250);
  });

  it("a full month fits, with retries and reworks, in both bounds", () => {
    for (const p of org.packages) {
      const worst = worstRuns(p.piecesPerMonth);
      expect(maxRunsFor(p.piecesPerMonth)).toBeGreaterThanOrEqual(
        Math.ceil(worst * 1.1));
    }
    expect(MONTH_MAX_RUNS).toBe(350);
    expect(SERVICE_DEFAULTS.runsPerDay).toBe(MONTH_MAX_RUNS);
    expect(SERVICE_DEFAULTS.runsPerDay).toBeGreaterThan(
      worstRuns(PACKAGE_2_PIECES) * 1.1);
  });

  it("is still a bound: a loop is stopped well under ten months", () => {
    expect(MONTH_MAX_RUNS).toBeLessThan(worstRuns(PACKAGE_2_PIECES) * 2);
  });
});
