// Review (LEDGER 4vd): the ads form store refuses what it cannot keep,
// and an order never changes hands, even when two clients save at the
// same moment.
import { describe, expect, it } from "vitest";
import { adsFormStore } from "../src/ads-form";
import { freshDb, host } from "./kit";

const fields = (o: object = {}) => ({ platforms: [{ platform: "meta",
  adAccount: null }], goal: "sales", emirates: ["dubai"],
languages: ["english"], monthlyAdBudgetAed: 5000, tier: null,
  accounts: { "meta-page": "yes" }, ...o });

async function store() {
  const h = await host(await freshDb());
  return { h, s: adsFormStore(h.db, h.time.iso) };
}

describe("the ads form store", () => {
  it("refuses an order id too long to keep, instead of throwing",
    async () => {
      const { h, s } = await store();
      const r = await s.save("kestrel-bakery", "x".repeat(101), fields());
      expect(r).toMatchObject({ ok: false, code: "invalid" });
      await h.close();
    }, 60_000);
  it("refuses a client id too long to keep, instead of throwing",
    async () => {
      const { h, s } = await store();
      const r = await s.save("c".repeat(101), "ord-1", fields());
      expect(r).toMatchObject({ ok: false, code: "invalid" });
      await h.close();
    }, 60_000);
  it("gives a new order to one client only when two save at once",
    async () => {
      const { h, s } = await store();
      const [a, b] = await Promise.all([
        s.save("client-a", "ord-race", fields({ goal: "sales" })),
        s.save("client-b", "ord-race", fields({ goal: "visits" }))]);
      expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
      const kept = await s.read("ord-race");
      expect(kept?.client).toBe(a.ok ? "client-a" : "client-b");
      await h.close();
    }, 60_000);
});
