import { describe, expect, it } from "vitest";
// @ts-expect-error the harness is a plain module of the tools folder
import { scenario } from "../../../tools/load-run.mjs";

// W-CAPACITY: the harness drives this package's own queue; the model
// beside it (tools/lib/capacity.mjs) must say the same, and the fix
// must beat today's settings. Free: fakes wait in virtual time.
type R = { months: { p50: number; max: number }; units: number };

describe("the load harness on the real queue", () => {
  it("makes one client's month and agrees with the model", async () => {
    const real: R = await scenario(1, "fixed");
    const model: R = await scenario(1, "fixed", { model: true });
    expect(real.units).toBeGreaterThan(200);
    expect(Math.abs(real.months.max - model.months.max))
      .toBeLessThan(model.months.max * 0.2);
  }, 120_000);

  it("the fixed settings finish a crowd sooner than today's", async () => {
    const today: R = await scenario(3, "today");
    const fixed: R = await scenario(3, "fixed");
    expect(fixed.months.p50).toBeLessThan(today.months.p50 * 0.6);
    expect(fixed.months.max).toBeLessThan(today.months.max);
  }, 240_000);

  it("no client waits for another's whole month (fair turns)",
    async () => {
      const r: R & { months: { min: number } } = await scenario(5,
        "fixed");
      expect(r.months.max).toBeLessThan(r.months.min * 6);
    }, 240_000);
});
