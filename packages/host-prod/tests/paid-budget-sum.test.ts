// The period's budget is every different paid event of its orders,
// added up; an ads order's ad money is the client's own stated figure;
// a budget that could not be written is kept and tried again.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingRecordPaidBudget } from "@payroll/marketing/marketing";
import { marketingOrderPlanKey } from "@payroll/contract";
import { syncCompare, syncPauseClass }
  from "../../marketing/src/marketing/services/sync-spend";
import { adsDoorsOf } from "../src/ads-doors";
import { adsFormStore } from "../src/ads-form";
import { budgetPass } from "../src/paid-budget";
import { pgRecords } from "../src/kv";
import { writeSocialForm } from "../src/social-form";
import { CLIENT } from "./kit";
import { world } from "./order-world";

const prices = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pr-")),
  "prices.json");
fs.writeFileSync(prices, JSON.stringify({ "organic-social-1": "5000.00",
  "paid-social": "1500.00" }));
process.env["MARKETING_PRICES_FILE"] = prices;

const AT = "2026-12-21T10:00:00Z";
const aed = (fils: number) => (fils / 100).toFixed(2);
const form = { platforms: [{ platform: "x", adAccount: null }],
  accounts: { "x-payment": "yes" },
  goal: "followers", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 6000, tier: "start" };

async function order(service: string, quiet = false) {
  const w = await world(service, () => ({ env: {}, ...(quiet ? {
    campaigns: { id: "ads", owns: () => true,
      paid: async () => ({ ok: true }) } } : {}) }), {},
  async ({ h, s, order: id }) => {
    if (service === "paid-social") {
      await adsDoorsOf(h, { writers: { x: {} as never } });
      const f = await adsFormStore(h.db, h.time.iso).save(CLIENT, id, form);
      expect(f.ok ? "" : f.why).toBe("");
      return;
    }
    await s.book.amend(CLIENT, id, () => ({ package: 1 }));
    return writeSocialForm(pgRecords(h.db, h.time.iso), CLIENT, id,
      { platforms: [{ platform: "instagram", handle: "demo.bakes" }],
        goal: "orders", package: 1 });
  });
  const store = w.h.ports.store;
  const mine = (await w.s.book.order(CLIENT, w.order))!;
  const period = marketingOrderPlanKey(mine);
  const pay = async (id: string, fils: number, of = w.order) => {
    await w.s.book.settle({ id, client: CLIENT, order: of, kind: "paid",
      amountFils: fils, at: AT }, (n) => ({ ...n, state: "paid",
      paidAt: AT }));
    return marketingRecordPaidBudget(store, { client: CLIENT, order: of,
      at: AT, event: { id, amountFils: fils } });
  };
  const budgets = async () => {
    const r = await store.get(CLIENT, "period-budget", period);
    return r.ok ? r.record.budgets : undefined;
  };
  return { ...w, store, mine, period, pay, budgets };
}

describe("the period's budget is the sum of its paid events", () => {
  it("adds a part payment and the rest", async () => {
    const w = await order("organic-social");
    const due = w.mine.grossFils;
    await w.pay("p1", due - 1000);
    await w.pay("p2", 1000);
    await w.pay("p2", 1000);
    expect((await w.budgets())?.contentCreating).toBe(aed(due));
    await w.h.close();
  }, 60_000);
  it("adds two orders of one period, though the sums match", async () => {
    const w = await order("organic-social");
    const due = w.mine.grossFils;
    const { session: _s, ...copy } = w.mine;
    const made = await w.store.create(CLIENT, "signup-order", JSON.parse(
      JSON.stringify({ ...copy, id: "order-two", planned: w.period })));
    expect(made.ok).toBe(true);
    await w.pay("p1", due);
    await w.pay("p2", due, "order-two");
    expect((await w.budgets())?.contentCreating).toBe(aed(2 * due));
    await w.h.close();
  }, 60_000);
  it("says a failed read aloud, never as a plain no", async () => {
    const w = await order("organic-social");
    await w.pay("p1", w.mine.grossFils);
    const down = async () => ({ ok: false as const,
      code: "store-failed" as const, message: "down" });
    for (const broken of [{ ...w.store, list: down },
      { ...w.store, get: down }]) {
      await expect(marketingRecordPaidBudget(broken as never, {
        client: CLIENT, order: w.order, at: AT, event: { id: "p1",
          amountFils: w.mine.grossFils } })).rejects.toThrow("down");
    }
    await w.h.close();
  }, 60_000);
  it("keeps the event marked and writes it on the next pass", async () => {
    const w = await order("organic-social");
    const real = w.store.create.bind(w.store);
    let broken = true;
    w.h.ports.store.create = (async (c: string, coll: never, r: never) =>
      broken && coll === "period-budget" ? { ok: false,
        code: "store-failed", message: "down" } : real(c, coll, r)) as never;
    expect((await w.s.callback(w.ev.body, w.ev.signature)).ok).toBe(true);
    await w.round();
    expect(await w.budgets()).toBeUndefined();
    await expect(budgetPass(w.h)).rejects.toThrow("down");
    broken = false;
    expect(await budgetPass(w.h)).toHaveLength(1);
    expect((await w.budgets())?.contentCreating)
      .toBe(aed(w.mine.grossFils));
    expect(await budgetPass(w.h)).toEqual([]);
    await w.h.close();
  }, 60_000);
});

describe("a paid ads order", () => {
  it("has its stated ad money as the budget, and no more", async () => {
    const w = await order("paid-social", true);
    expect(await w.s.callback(w.ev.body, w.ev.signature)).toMatchObject({
      ok: true });
    await w.round();
    expect(await w.budgets()).toEqual({ boostingAndOthers: "6000.00",
      contentCreating: aed(w.mine.grossFils) });
    const spent = { ...w.store, list: (async (c: string, coll: string,
      f: never) => coll === "spend-entry" ? { ok: true, records: [{
      record: { campaign: "c1", period: w.period, amount: "6000.01" } }] }
      : w.store.list(c, coll as never, f)) as never };
    const found = await syncCompare({ ...w.h.ports, store: spent } as never,
      syncPauseClass(), "0.00", CLIENT, w.period, undefined);
    expect(found?.overBudget).toBe(true);
    await w.h.close();
  }, 60_000);
});
