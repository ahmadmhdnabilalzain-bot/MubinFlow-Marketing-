// A held price (4ro) is never shown to or paid by a live order: the
// estimate and the payment answer "price not set yet", nothing charged.
// A dry run or test order may use the figure.
import { describe, expect, it, vi } from "vitest";
import { MARKETING_COST_PARTS } from "@payroll/contract";
import { marketingBilling } from "../../../src/marketing";
import type { MarketingStoreOps } from "../../../src/marketing";
import { marketingPriceCheck, type PricedTier }
  from "../../../src/marketing/services/toolhost-prices";
import type { MarketingToolEnv }
  from "../../../src/marketing/services/toolhost-types";
import { rig, uid } from "./kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const HASH = "a".repeat(64);
const scope = { markName: "Demo", languages: ["en", "ar"],
  usageList: ["card", "sign"], colours: ["#112233"] };
const sheet = { workMicros: 10_000_000, roundMicros: 2_000_000,
  sheetDate: "2026-12-11", lines: [{ label: "routes", count: 2 }] };
const terms = () => ({ version: "svc-1", wordingHash: HASH });

async function world(dryOrders?: boolean) {
  const r = await rig();
  const billing = marketingBilling(r.ports, r.host.capabilities.billing,
    r.settings, { serviceTerms: terms,
      ...(dryOrders === undefined ? {} : { dryOrders }) });
  const est = (route: string) => billing.orderEstimate({
    session: r.owner, client: r.client, id: uid(10), route,
    inquiry: "brief-1", scope, sheet });
  const pay = async () => billing.orderService({ session: r.owner,
    client: r.client, id: uid(10), cardRef: await r.card(),
    expectedPrice: "1500.00", termsAccepted: true, termsHash: HASH });
  return { r, est, pay };
}

describe("a live order and a held price", () => {
  it.each(["logo", "website"])("gets no %s price and pays nothing",
    async (route) => {
      const w = await world();
      const got = await w.est(route);
      expect(got).toMatchObject({ ok: false, code: "no-price" });
      expect(JSON.stringify(got)).toMatch(/price not set yet/);
      expect(JSON.stringify(got)).not.toMatch(/1500|2000/);
      expect(w.r.host.test.payments.effects()).toBe(0);
    });
  it("cannot pay an estimate a dry run left behind", async () => {
    const dry = await world(true);
    expect(await dry.est("logo")).toMatchObject({ ok: true });
    const live = marketingBilling(dry.r.ports,
      dry.r.host.capabilities.billing, dry.r.settings,
      { serviceTerms: terms });
    expect(await live.orderService({ session: dry.r.owner,
      client: dry.r.client, id: uid(10), cardRef: await dry.r.card(),
      expectedPrice: "1500.00", termsAccepted: true, termsHash: HASH }))
      .toMatchObject({ ok: false, code: "no-price" });
    expect(dry.r.host.test.payments.effects()).toBe(0);
  });
  it("is open to a dry run", async () => {
    const w = await world(true);
    expect(await w.est("logo")).toMatchObject({ ok: true });
    expect(await w.pay()).toMatchObject({ ok: true });
  });
});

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
