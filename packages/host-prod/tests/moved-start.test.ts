// The plan filed in set-up and the payment for a later start, on the
// real host: calendar, pieces and the money read one and the same key.
import { describe, expect, it } from "vitest";
import {
  marketingPeriodAt, marketingRecordPlanPayment, marketingSpendGate,
} from "@payroll/marketing/marketing";
import { hostServices } from "../src";
import { CLIENT, FULL, freshDb, hand, host } from "./kit";

const PLANNED = "2026-12-07-30d", PAID = "2026-12-12-30d";

async function world(budgets: string[]) {
  const now = hand();
  const h = await host(await freshDb(), { now }, { secrets: {
    ...FULL.secrets, "stripe-hook": "HOOK" } });
  const s = await hostServices(h).signup();
  const store = h.ports.store, at = h.time.iso();
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 12, owner: CLIENT, at });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at });
  await store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: at });
  const { giveRecommendation } = await import("../../signup/tests/kit");
  await giveRecommendation({ host: { ports: { store } } } as never, CLIENT);
  for (const [i, period] of budgets.entries()) {
    await store.create(CLIENT, "period-budget", { client: CLIENT, period,
      enteredAt: new Date(now() + i * 1000).toISOString(),
      budgets: { contentCreating: "800.00", boostingAndOthers: "0.00" } });
  }
  const c = await s.flow.choose(CLIENT, "standard",
    { start: "2026-12-12", days: 30 });
  if (!c.ok) throw new Error(c.message);
  await s.book.amend(CLIENT, c.order.id, () => ({ state: "paid" }));
  return { h, s, order: (await s.book.order(CLIENT, c.order.id))! };
}

describe("a start moved at payment, on the host", () => {
  it("keeps the plan's key for days, money and approval", async () => {
    const w = await world([PLANNED]);
    const store = w.h.ports.store;
    expect(w.order.planned).toBe(PLANNED);
    for (const day of ["2026-12-08", "2027-01-09"]) {
      expect(await marketingPeriodAt(store, CLIENT, day)).toBe(PLANNED);
    }
    await store.create(CLIENT, "signup-payment", { id: "evt-1", client:
      CLIENT, order: w.order.id, kind: "paid", amountFils: 80000,
      at: w.h.time.iso() });
    const terms = await store.create(CLIENT, "terms", { client: CLIENT,
      by: { userId: "u1", name: "Noor", role: "client-owner" },
      at: w.h.time.iso(), termsVersion: "1",
      wordingHash: "0".repeat(64) });
    expect(terms).toMatchObject({ ok: true });
    expect(await marketingRecordPlanPayment(store, { client: CLIENT,
      order: w.order.id, at: w.h.time.iso(), event: { id: "evt-1",
        amountFils: 80000 } })).toEqual(expect.objectContaining({ ok: true }));
    const gate = marketingSpendGate(store);
    expect((await gate(CLIENT, PLANNED)).ok).toBe(true);
    expect((await gate(CLIENT, PAID)).ok).toBe(false);
  });
  it("set up again for the paid day: that key alone", async () => {
    const w = await world([PLANNED, PAID]);
    expect(w.order.planned).toBeUndefined();
  });
});
