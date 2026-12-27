// The paid event makes the period's budget for its order: no person
// enters it and nobody approves a plan. Once per order and period.
import { describe, expect, it } from "vitest";
import { marketingRecordPaidBudget, marketingSpendGate }
  from "@payroll/marketing/marketing";
import { marketingOrderPlanKey } from "@payroll/contract";
import { writeSocialForm } from "../src/social-form";
import { pgRecords } from "../src/kv";
import { CLIENT } from "./kit";
import { world } from "./order-world";

process.env["MARKETING_PRICES_FILE"] = new URL(
  "../../signup/tests/fixtures/prices.json", import.meta.url).pathname;

const made = { id: "p1", kind: "post" as const, platform: "instagram",
  day: "2026-12-21", caption: { en: "Hello", ar: "مرحبا" }, files: [],
  standIn: true };

async function paid() {
  const mine: string[] = [];
  const social = { orders: async () => mine, facts: async () => ({
    briefConfirmed: true, paid: true, regulated: false, count: 1,
    business: "Demo" }),
  makeSet: async () => ({ ok: true as const, pieces: [made] }),
  senior: async () => ({ ok: true as const }),
  repair: async (_c: string, _o: string, p: never) => p,
  revise: async (_c: string, _o: string, p: never) => p,
  acts: async () => [], settle: async () => undefined,
  deliver: async () => ({ ok: true as const, ref: "zips/x.zip",
    sha256: "a".repeat(64) }) };
  const w = await world("organic-social", () => ({ env: {}, social }), {},
    async ({ h, s, order }) => {
      await s.book.amend(CLIENT, order, () => ({ package: 1 }));
      return writeSocialForm(pgRecords(h.db, h.time.iso), CLIENT, order,
        { platforms: [{ platform: "instagram", handle: "demo.bakes" }],
          goal: "orders", package: 1 });
    });
  mine.push(w.order);
  const store = w.h.ports.store;
  const order = (await w.s.book.order(CLIENT, w.order))!;
  const period = marketingOrderPlanKey(order);
  const event = async () => {
    expect((await w.s.callback(w.ev.body, w.ev.signature)).ok).toBe(true);
    await w.round();
  };
  const budgets = async () => {
    const l = await store.list(CLIENT, "period-budget");
    return l.ok ? l.records : [];
  };
  return { ...w, store, order, period, event, budgets };
}

describe("a paid event makes the period's budget", () => {
  it("writes it from the sum paid, with no plan approval", async () => {
    const w = await paid();
    expect(await w.budgets()).toEqual([]);
    await w.event();
    const rows = await w.budgets();
    expect(rows.map((r) => r.record)).toEqual([expect.objectContaining({
      client: CLIENT, period: w.period, budgets: { boostingAndOthers:
        "0.00", contentCreating: (w.order.grossFils / 100).toFixed(2) } })]);
    const plans = await w.store.list(CLIENT, "plan-approval");
    expect(plans.ok && plans.records).toEqual([]);
    expect((await marketingSpendGate(w.store)(CLIENT, w.period)).ok)
      .toBe(true);
    await w.h.close();
  }, 60_000);
  it("makes nothing twice for a second identical event", async () => {
    const w = await paid();
    await w.event();
    const first = await w.budgets();
    expect(first).toHaveLength(1);
    await w.event();
    expect(await w.budgets()).toEqual(first);
    // a start tried again records the same payment again
    await marketingRecordPaidBudget(w.store, { client: CLIENT,
      order: w.order.id, at: "2027-01-01T00:00:00Z", event: {
        id: "evt-1", amountFils: w.order.grossFils } });
    expect(await w.budgets()).toEqual(first);
    await w.h.close();
  }, 60_000);
  it("keeps the advertising money the client stated", async () => {
    const w = await paid();
    await w.store.create(CLIENT, "period-budget", { client: CLIENT,
      period: w.period, enteredAt: "2026-12-01T00:00:00Z",
      budgets: { contentCreating: "1.00", boostingAndOthers: "700.00" } });
    await w.event();
    expect((await w.budgets()).map((r) => r.record.budgets)).toEqual([{
      boostingAndOthers: "700.00",
      contentCreating: (w.order.grossFils / 100).toFixed(2) }]);
    await w.h.close();
  }, 60_000);
});
