// A held order has a payment on record and starts nothing: the starter
// and the read-back step ask the order before they ask the payment.
import { describe, expect, it } from "vitest";
import { orderStarter, type OrderMachine } from "../src/order-machines";
import { readBackStep } from "../src/read-back-order";
import { signupOf } from "../src/signup";
import { CLIENT, freshDb, host } from "./kit";

const ORDER = `${CLIENT}-study-order`;

async function held() {
  const h = await host(await freshDb());
  const w = await signupOf(h);
  await w.book.saveOrder({ id: ORDER, client: CLIENT, tier: "standard",
    service: "website", lines: [{ kind: "service", description: "Work",
      quantity: 1, unitFils: 5000, netFils: 5000 }], netFils: 5000,
    grossFils: 5000, creditFils: 0, state: "awaiting-payment",
    session: "cs_1", notices: [], createdAt: h.time.iso(),
    period: { start: "2026-12-08", end: "2026-12-08", days: 1 } });
  await w.book.amend(CLIENT, ORDER, { held: { session: "cs_1",
    amountFils: 5000, at: h.time.iso(), why: "We have your payment.",
    missing: false } });
  const made = await h.ports.store.create(CLIENT, "signup-payment", {
    id: "evt-1", client: CLIENT, order: ORDER, kind: "paid",
    amountFils: 5000, at: h.time.iso() } as never);
  expect(made.ok ? "" : made.message).toBe("");
  return h;
}

describe("a held order", () => {
  it("reaches no order machine", async () => {
    const h = await held();
    const paid: string[] = [];
    const machine = { id: "website", owns: async () => true,
      paid: async (p: { order: string }) => {
        paid.push(p.order);
        return { ok: true };
      } } as unknown as OrderMachine;
    expect(await orderStarter(h, [machine])(CLIENT, ORDER))
      .toMatchObject({ ok: true });
    expect(paid).toEqual([]);
  });
  it("gets no read-back page and no start", async () => {
    const h = await held();
    const asked: string[] = [];
    const page = async (_c: string, order: string) => {
      asked.push(order);
      return { refused: "not now" };
    };
    expect(await readBackStep(h, { page } as never).run()).toEqual([]);
    expect(asked).toEqual([]);
  });
});
