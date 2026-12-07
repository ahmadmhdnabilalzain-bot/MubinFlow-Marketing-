// The price of the machine's hour comes from the dated table, never
// from a figure in the cost's code.
import { describe, expect, it } from "vitest";
import {
  MARKETING_MACHINE_RATE_TABLE, marketingMachineRates,
  marketingPieceCost, type MarketingStoreOps,
} from "../../../src/marketing";

const acts = (xs: { device: string; machineMs: number }[]) => ({
  list: async (_c: string, kind: string) => ({ ok: true,
    records: kind === "finishing-act" ? xs.map((r) => ({ record: r }))
      : [] }) }) as unknown as MarketingStoreOps;
const HOUR = 3_600_000;

describe("the machine rates", () => {
  it("every row names its provider, its page and its day", () => {
    for (const r of MARKETING_MACHINE_RATE_TABLE) {
      expect(r.page).toMatch(/^https:\/\//);
      expect(r.readOn).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(r.basis.length).toBeGreaterThan(20);
    }
    expect(MARKETING_MACHINE_RATE_TABLE.map((r) => r.device))
      .toEqual(["cpu", "NVIDIA L4"]);
  });
  it("the cost reads the table, by the hour and by the device",
    async () => {
      const c = await marketingPieceCost(acts([
        { device: "cpu", machineMs: HOUR },
        { device: "nvidia l4", machineMs: HOUR / 2 },
        { device: "mystery-gpu", machineMs: 1000 }]), "c", "p",
      marketingMachineRates("2026-12-08").rates);
      expect(c.byCraft.finishing).toBe(252_576 + 497_088);
      expect(c.unrated).toEqual(["mystery-gpu"]);
    });
  it("a row read too long ago is not used", () => {
    const old = marketingMachineRates("2027-06-01");
    expect(old.rates).toEqual({});
    expect(old.stale).toEqual(["cpu", "NVIDIA L4"]);
    expect(Object.keys(marketingMachineRates("2026-12-20").rates))
      .toEqual(["cpu", "NVIDIA L4"]);
  });
});
