// A held price (4ro) is refused in a client's tier even when there is
// no cost table to check the rest of the tier against.
import { describe, expect, it } from "vitest";
import type { MarketingStoreOps } from "../../../src/marketing";
import { marketingPriceCheck, type PricedTier }
  from "../../../src/marketing/services/toolhost-prices";
import type { MarketingToolEnv }
  from "../../../src/marketing/services/toolhost-types";

const tier = { tier: "growth", plan: [], contentForPeriod: "0.00",
  services: [{ service: "search", workId: "w",
    priceForPeriod: "1500.00" }] } as unknown as PricedTier;

const check = (sample: boolean, pricing: boolean,
  t: PricedTier = tier) => {
  const env = { run: { client: "c" }, opts: pricing ? { pricing:
    async () => ({ rate: { date: "2026-12-24" } }) } : {} };
  const tx = { list: async () => ({ ok: true, records: [] }),
    get: async () => ({ ok: true, record: { sample } }) };
  return marketingPriceCheck(env as unknown as MarketingToolEnv,
    tx as unknown as MarketingStoreOps, [t]);
};

describe("a held price with nothing to cost it against", () => {
  it.each([true, false])("is not shown to a real client (%s)",
    async (pricing) => {
      expect(await check(false, pricing)).toMatch(/price not set yet/);
    });
  it("lets the words for a held price through", async () => {
    const words = { ...tier, services: [{ ...tier.services![0]!,
      priceForPeriod: "price not set yet" }] } as PricedTier;
    expect(await check(false, false, words)).toBeNull();
  });
  it("stays open to a sample client's dry proposal", async () => {
    expect(await check(true, false)).toBeNull();
  });
});
