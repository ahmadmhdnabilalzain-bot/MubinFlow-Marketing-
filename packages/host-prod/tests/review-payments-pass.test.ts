// The runner's look at money, over a stand-in Stripe: a call-back that
// never came loses no payment, and it is taken once.
import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { paymentsStep } from "../src/runner-payments";
import { signupOf } from "../src/signup";
import { giveList } from "../../signup/tests/list-kit";
import { CLIENT, FULL, freshDb, host } from "./kit";

const ORDER = `${CLIENT}-study-order`;
const session = (id: string, order: string, amount: number) => ({ id,
  payment_status: "paid", amount_total: amount, currency: "aed",
  metadata: { client: CLIENT, order } });

async function world(sessions: object[]) {
  const asked: string[] = [];
  const h = await host(await freshDb(), { http: { stripe: async (r: {
    method: string; url: string }) => {
    asked.push(r.url);
    return { status: 200, body: JSON.stringify({ data: sessions,
      has_more: false }) };
  } } } as never, { secrets: { ...FULL.secrets,
    "stripe-hook": "HOOK" }, vendors: { stripe: { on: true,
    keySecret: "stripe-key", webhookSecret: "stripe-hook" } } });
  await h.ports.store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: h.time.iso() });
  const w = await signupOf(h);
  await w.book.saveOrder({ id: ORDER, client: CLIENT,
    service: "website", lines: [{ kind: "service", description: "Work",
      quantity: 1, unitFils: 5000, netFils: 5000 }], netFils: 5000,
    grossFils: 5000, state: "awaiting-payment",
    session: "cs_1", notices: [], createdAt: h.time.iso(),
    period: { start: "2026-12-08", end: "2026-12-08", days: 1 } });
  // LEDGER 5dp: an order is paid for only with its list answered
  // and the client's yes on the order itself
  await giveList(h.ports.store, CLIENT, ORDER, "website");
  const queued = async () => (await h.db.query("select unique_key from "
    + "queue_units where kind = 'website-order-start'")).rows;
  const toTeam = async () => (await h.db.query("select key from host_kv "
    + "where area = 'runner-held' and key like 'money:%'")).rows;
  return { h, w, asked, queued, toTeam };
}

describe("a payment whose call-back never came", () => {
  it("is found, taken once and its work handed over once", async () => {
    const t = await world([session("cs_1", ORDER, 5000)]);
    expect(t.w.provider).toBe("stripe");
    const step = paymentsStep(t.h);
    expect(await step.run()).toEqual({ read: 1, taken: 1 });
    expect(await step.run()).toEqual({ read: 1, taken: 0 });
    expect(t.asked[0]).toContain("status=complete");
    expect((await t.w.book.order(CLIENT, ORDER))!.state).toBe("paid");
    expect(await t.queued()).toHaveLength(1);
    expect(await t.w.book.invoices(CLIENT)).toHaveLength(1);
    expect(await t.toTeam()).toHaveLength(0);
    // the call-back comes after all
    const body = JSON.stringify({ id: "evt_1",
      type: "checkout.session.completed",
      data: { object: session("cs_1", ORDER, 5000) } });
    const at = Math.floor(t.h.time.ms() / 1000);
    const sig = createHmac("sha256", "whsec_0001")
      .update(`${at}.${body}`).digest("hex");
    expect(await t.w.callback(body, `t=${at},v1=${sig}`))
      .toEqual({ ok: true, applied: false });
    const pays = await t.h.ports.store.list(CLIENT, "signup-payment");
    expect(pays.ok && pays.records).toHaveLength(1);
  });

  it("tells our team, once, of money that matches no order or another "
    + "sum", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const t = await world([session("cs_lost", "no-such-order", 700),
      session("cs_old", ORDER, 4000)]);
    const step = paymentsStep(t.h);
    await step.run();
    await step.run();
    warn.mockRestore();
    const o = (await t.w.book.order(CLIENT, ORDER))!;
    // the old page's money is held: the order keeps its own price
    expect(o).toMatchObject({ state: "awaiting-payment", grossFils: 5000,
      held: { session: "cs_old", amountFils: 4000 } });
    expect((await t.toTeam()).map((r) => String(r.key)).sort())
      .toEqual(["money:cs_lost", "money:cs_old"]);
  });
});
