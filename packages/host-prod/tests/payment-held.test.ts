// Money that arrives while the client still owes answers, on the real
// host: kept, no work queued, the account manager told once, and the
// work queued by the runner once the answers are in.
import { describe, expect, it } from "vitest";
import { paymentsStep } from "../src/runner-payments";
import { signupOf } from "../src/signup";
import { giveList } from "../../signup/tests/list-kit";
import { CLIENT, FULL, freshDb, host } from "./kit";

const ORDER = `${CLIENT}-study-order`;
const paid = { id: "cs_1", payment_status: "paid", amount_total: 5000,
  currency: "aed", metadata: { client: CLIENT, order: ORDER } };

async function world() {
  const h = await host(await freshDb(), { http: { stripe: async () => ({
    status: 200, body: JSON.stringify({ data: [paid],
      has_more: false }) }) } } as never, { secrets: { ...FULL.secrets,
    "stripe-hook": "HOOK" }, vendors: { stripe: { on: true,
    keySecret: "stripe-key", webhookSecret: "stripe-hook" } } });
  await h.ports.store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: h.time.iso() });
  const w = await signupOf(h);
  await w.book.saveOrder({ id: ORDER, client: CLIENT, tier: "standard",
    service: "website", lines: [{ kind: "service", description: "Work",
      quantity: 1, unitFils: 5000, netFils: 5000 }], netFils: 5000,
    grossFils: 5000, creditFils: 0, state: "awaiting-payment",
    session: "cs_1", notices: [], createdAt: h.time.iso(),
    period: { start: "2026-12-08", end: "2026-12-08", days: 1 } });
  const queued = async () => (await h.db.query("select unique_key from "
    + "queue_units where kind = 'website-order-start'")).rows;
  const told = async () => (await h.db.query("select key, value from "
    + "host_kv where key like '%payment-held%'")).rows;
  return { h, w, queued, told };
}

describe("a payment with answers still owed", () => {
  it("is held, told once, and starts by itself", async () => {
    const t = await world();
    const step = paymentsStep(t.h);
    await step.run();
    await step.run();
    let o = (await t.w.book.order(CLIENT, ORDER))!;
    expect(o.state).toBe("awaiting-payment");
    expect(o.held).toMatchObject({ amountFils: 5000, missing: true });
    expect(await t.queued()).toHaveLength(0);
    expect(await t.told()).toHaveLength(1);
    expect(JSON.stringify(await t.told())).toContain("account-manager");
    await giveList(t.h.ports.store, CLIENT, ORDER, "website");
    await step.run();
    await step.run();
    o = (await t.w.book.order(CLIENT, ORDER))!;
    expect(o.state).toBe("paid");
    expect(await t.queued()).toHaveLength(1);
    expect(await t.w.book.invoices(CLIENT)).toHaveLength(1);
  });
});
