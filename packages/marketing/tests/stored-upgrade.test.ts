// Records stored before two rounds and before quoting went are read as
// today's shape, by one typed step, and nothing is dropped silently.
import { describe, expect, it } from "vitest";
import { MarketingJobRequestRouting, MarketingServiceOrder }
  from "@payroll/contract";
import { marketingStoredRefusal, marketingUpgradeStored }
  from "../src/marketing";
import { marketingStoreOps }
  from "../src/marketing/memory/store-ops";

const AT = "2026-12-01T09:00:00Z";
const ID = "3b241101-e2bb-4255-8caf-4136c566a962";
const order = { id: ID, client: "mubinflow-ae-site",
  route: "website", state: "paid", inquiry: "A new site",
  estimate: { sheetDate: "2026-12-01", rateDate: "2026-12-01",
    price: "100.00", roundsSold: 1,
    lines: [{ label: "Pages", count: 5 }] },
  terms: { version: "v1", wordingHash: "a".repeat(64), at: AT,
    by: { role: "client-owner", name: "Owner", userId: ID } },
  charge: ID, paidAt: AT, roundsUsed: 1, changes: [], openedAt: AT };
const routing = { client: "mubinflow-ae-site", jobNumber: "C-0001-J001",
  n: 1, request: "Add a shop", reason: "not-a-revision",
  state: "quoted", askedAt: AT, priceFils: 50000, quotedAt: AT };

describe("a stored record of the old shape", () => {
  it("reads a one-round order as two rounds, rounds used kept", () => {
    const got = marketingUpgradeStored("service-order", order);
    const p = MarketingServiceOrder.parse(got);
    expect([p.estimate!.roundsSold, p.roundsUsed]).toEqual([2, 1]);
  });
  it("reads an old routing state as recorded and keeps what it was",
    () => {
      const p = MarketingJobRequestRouting.parse(
        marketingUpgradeStored("job-request-routing", routing));
      expect([p.state, p.was]).toEqual(["recorded",
        { state: "quoted", priceFils: 50000 }]);
    });
  it("keeps the payment of a routing that was paid", () => {
    const got = marketingUpgradeStored("job-request-routing",
      { ...routing, state: "paid", order: "ord_9", paidAt: AT });
    expect(MarketingJobRequestRouting.parse(got).was).toMatchObject(
      { state: "paid", order: "ord_9", paidAt: AT });
  });
  it("leaves today's records and other collections alone", () => {
    const now = { ...routing, state: "recorded" };
    expect(marketingUpgradeStored("job-request-routing", now)).toBe(now);
    expect(marketingUpgradeStored("profile", order)).toBe(order);
  });
  it("is what a read of the store gives back", async () => {
    const data = new Map([["service-order",
      new Map([[ID, { version: 1, record: order }]])]]);
    const ops = marketingStoreOps(() => data as never);
    const got = await ops.get(order.client, "service-order", ID);
    expect(got).toMatchObject({ ok: true,
      record: { estimate: { roundsSold: 2 } } });
  });
});

describe("the retired key cameBy (LEDGER 5di)", () => {
  const profile = { client: "mubinflow-ae-site", cameBy: "self-serve" };
  const ops = (record: object) => marketingStoreOps(() => new Map([[
    "profile", new Map([["mubinflow-ae-site",
      { version: 1, record }]])]]) as never);

  it("is dropped on a read at self-serve only", async () => {
    expect(marketingUpgradeStored("profile", profile))
      .toEqual({ client: "mubinflow-ae-site" });
    expect(marketingStoredRefusal("profile", profile)).toBe(null);
    const got = await ops(profile).get("mubinflow-ae-site", "profile",
      "mubinflow-ae-site");
    expect(got.ok && "cameBy" in got.record).toBe(false);
  });
  it("is refused by name at any other value, on every read", async () => {
    const old = { ...profile, cameBy: "proposal" };
    const store = ops(old);
    for (const got of [
      await store.get("mubinflow-ae-site", "profile", "mubinflow-ae-site"),
      await store.list("mubinflow-ae-site", "profile"),
    ]) {
      expect(got).toMatchObject({ ok: false, code: "invalid-record" });
      expect(JSON.stringify(got)).toContain("cameBy");
    }
  });
  it("is refused in a new write, whatever it holds", async () => {
    const store = marketingStoreOps(() => new Map() as never);
    for (const cameBy of ["self-serve", "proposal"]) {
      const got = await store.create("mubinflow-ae-site", "profile",
        { ...profile, cameBy } as never);
      expect(got).toMatchObject({ ok: false, code: "invalid-record" });
    }
  });
});
