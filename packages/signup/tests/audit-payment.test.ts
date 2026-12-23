// A paid order stays paid, is asked for once, and a payment that
// failed can be tried again.
import { describe, expect, it } from "vitest";
import { handleCallback, type PayEvent } from "../src";
import { payByEvent, PERIOD, signedUp, world } from "./kit";

const URLS = { success: "/ok", cancel: "/no" };
type W = ReturnType<typeof world>;

async function fresh() {
  const w = world();
  await w.ready;
  return { w, ...await signedUp(w) };
}

const event = async (w: W, client: string, id: string, evt: string,
  kind: PayEvent["kind"], onPaid?: () => Promise<void>) => {
  const o = (await w.book.order(client, id))!;
  const c = w.pay.call({ id: evt, kind, session: o.session!, client,
    period: id, amount: o.grossFils - o.creditFils, currency: "AED" });
  return handleCallback({ book: w.book, pay: w.pay.port,
    supplier: w.supplier, now: w.now,
    ...(onPaid ? { onPaid } : {}) }, c.body, c.signature);
};

describe("a paid order", () => {
  it("is not asked for again", async () => {
    const { w, client, order } = await fresh();
    await payByEvent(w, client, order.id);
    const before = w.pay.pending.size;
    const again = await w.flow.pay(client, order.id, URLS);
    expect(again).toMatchObject({ ok: false, code: "already-paid" });
    expect(await w.flow.payState(client, order.id))
      .toMatchObject({ ok: false, code: "already-paid" });
    expect(w.pay.pending.size).toBe(before);
    expect((await w.book.order(client, order.id))!.state).toBe("paid");
  });

  it("is not turned unpaid by a save made from an older read",
    async () => {
      const { w, client, order } = await fresh();
      const stale = (await w.book.order(client, order.id))!;
      await payByEvent(w, client, order.id);
      await w.book.saveOrder({ ...stale, state: "awaiting-payment" });
      expect((await w.book.order(client, order.id))!.state).toBe("paid");
      await w.book.settle({ id: "evt-late-fail", client, order: order.id,
        kind: "failed", amountFils: stale.grossFils,
        at: "2026-12-07T09:00:00.000Z" },
      { ...stale, state: "payment-failed" });
      expect((await w.book.order(client, order.id))!.state).toBe("paid");
    });

  it("starts its work once, however many paid events name it",
    async () => {
      const { w, client, order } = await fresh();
      await w.flow.pay(client, order.id, URLS);
      let starts = 0;
      const start = async () => { starts += 1; };
      await event(w, client, order.id, "evt-a", "paid", start);
      await event(w, client, order.id, "evt-b", "paid", start);
      expect(starts).toBe(1);
    });
});

describe("after a payment failed", () => {
  it("opens a new payment page, also after the plan is chosen again",
    async () => {
      const { w, client, order } = await fresh();
      await w.flow.pay(client, order.id, URLS);
      const first = (await w.book.order(client, order.id))!.session;
      await event(w, client, order.id, "evt-f", "failed");
      await w.flow.choose(client, "standard", PERIOD);
      const r = await w.flow.pay(client, order.id, URLS);
      expect(r.ok).toBe(true);
      const second = (await w.book.order(client, order.id))!.session;
      expect(second).not.toBe(first);
    });
});

describe("one proof of an e-mail", () => {
  it("makes one client when the form is sent twice at once", async () => {
    const w = world();
    const s = await w.flow.start("twice@example.test");
    if (!s.ok) throw new Error(s.message);
    await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
    const send = () => w.flow.complete({ mobile: "0500000003",
      email: "twice@example.test", proof: s.proof, business: "Twice Cafe",
      terms: w.texts.terms.version, privacy: w.texts.privacy.version });
    const got = await Promise.all([send(), send()]);
    expect(got.filter((r) => r.ok)).toHaveLength(1);
  });
});

describe("the date on an invoice", () => {
  it("is the UAE's day, not the day in London", async () => {
    const { w, client, order } = await fresh();
    await w.flow.pay(client, order.id, URLS);
    const o = (await w.book.order(client, order.id))!;
    const c = w.pay.call({ id: "evt-night", kind: "paid",
      session: o.session!, client, period: order.id,
      amount: o.grossFils, currency: "AED" });
    await handleCallback({ book: w.book, pay: w.pay.port,
      supplier: w.supplier,
      now: () => new Date("2026-12-08T21:00:00.000Z") },
    c.body, c.signature);
    const [invoice] = await w.book.invoices(client);
    expect(invoice!.issuedOn).toBe("2026-12-09");
  });

  it("is issued in the first hours of a UAE new year", async () => {
    const { w, client, order } = await fresh();
    await w.flow.pay(client, order.id, URLS);
    const o = (await w.book.order(client, order.id))!;
    const at = "2026-12-31T21:00:00.000Z";
    w.host.test.clock.set(at);
    const c = w.pay.call({ id: "evt-new-year", kind: "paid",
      session: o.session!, client, period: order.id,
      amount: o.grossFils, currency: "AED" });
    await handleCallback({ book: w.book, pay: w.pay.port,
      supplier: w.supplier, now: () => new Date(at) },
    c.body, c.signature);
    const [invoice] = await w.book.invoices(client);
    expect(invoice?.number).toContain("-2027-");
    expect(invoice?.issuedOn).toBe("2027-01-01");
  });
});
