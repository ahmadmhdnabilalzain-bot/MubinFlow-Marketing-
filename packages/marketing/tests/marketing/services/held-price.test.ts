// A held price (4ro) is never shown in a live client's proposal; a
// sample client's dry one may use it.
import { describe, expect, it, vi } from "vitest";
import { MARKETING_COST_PARTS } from "@payroll/contract";
import type { MarketingStoreOps } from "../../../src/marketing";
import { marketingPriceCheck, type PricedTier }
  from "../../../src/marketing/services/toolhost-prices";
import type { MarketingToolEnv }
  from "../../../src/marketing/services/toolhost-types";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

describe("a proposal tier and a held price", () => {
  const today = "2026-12-24";
  const work = { id: "w", service: "search", parts: MARKETING_COST_PARTS
    .map((part) => ({ part, micros: 1, basis: "measured", asOf: today })) };
  const tier = { tier: "growth", plan: [], contentForPeriod: "0.00",
    services: [{ service: "search", workId: "w",
      priceForPeriod: "1500.00" }] } as unknown as PricedTier;
  const check = (sample: boolean, price = "1500.00") => {
    const t = { ...tier, services: [{ service: "search", workId: "w",
      priceForPeriod: price }] };
    const env = { run: { client: "c" }, opts: { pricing: async () => (
      { rate: { date: today }, ownerPriceFils: {} }) } };
    const tx = {
      list: async () => ({ ok: true,
        records: [{ record: { version: 1, rows: [], works: [work] } }] }),
      get: async () => ({ ok: true, record: { sample } }),
    };
    return marketingPriceCheck(env as unknown as MarketingToolEnv,
      tx as unknown as MarketingStoreOps, [t]);
  };

  it("shows a real client no held service figure", async () => {
    const why = await check(false);
    expect(why).toMatch(/price not set yet/);
    expect(why).not.toMatch(/1500/);
  });
  it("takes the words for it in a real client's proposal", async () => {
    expect(await check(false, "price not set yet")).toBeNull();
  });
  it("lets a sample client's dry proposal use it", async () => {
    expect(await check(true)).toBeNull();
  });
});
