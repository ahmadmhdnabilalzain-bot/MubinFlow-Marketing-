import { describe, expect, it } from "vitest";
import {
  buildPdf, handleCallback, invoiceRows, maySpend, type PayEvent,
} from "../src";
import {
  giveRecommendation, keyOf, PERIOD, PERIOD_KEY, signedUp, world,
} from "./kit";

async function toPayPage(w: ReturnType<typeof world>) {
  const { client, order } = await signedUp(w);
  const r = await w.flow.pay(client, order.id,
    { success: "/ok", cancel: "/no" });
  if (!r.ok) throw new Error(r.message);
  const p = (await w.book.order(client, order.id))!;
  const ev = (id: string, kind: PayEvent["kind"]): PayEvent => ({ id,
    kind, session: p.session!, client, period: p.id,
    amount: p.grossFils, currency: "AED" });
  return { client, p, ev };
}
const handle = async (w: ReturnType<typeof world>, e: PayEvent) => {
  const c = w.pay.call(e);
  return handleCallback({ book: w.book, pay: w.pay.port,
    supplier: w.supplier, now: w.now }, c.body, c.signature);
};

describe("sign-up to open work, on the scripted provider", () => {
  it("signs up, chooses, pays, and work opens", async () => {
    const w = world();
    const { client, p, ev } = await toPayPage(w);
    expect((await w.book.account(client))?.business).toBe("Rimal Cafe");
    expect((await maySpend(w.book, client, keyOf(p))).ok).toBe(false);
    expect(await handle(w, ev("evt-1", "paid")))
      .toEqual({ ok: true, applied: true });
    expect(await maySpend(w.book, client, keyOf(p)))
      .toEqual({ ok: true, by: "payment" });
    const [inv] = await w.book.invoices(client);
    expect(inv!.number).toBe("INV-operator-own-2026-00001");
    expect(inv!.netFils + inv!.vat.amountFils).toBe(inv!.grossFils);
    expect(inv!.title).toBe("Invoice");
    expect(inv!.vat.amountFils).toBe(0);
    expect(inv!.grossFils).toBe(inv!.netFils);
    expect(inv!.lines.some((l) => l.taxNote)).toBe(true);
    const pdf = buildPdf(invoiceRows(inv!));
    expect(new TextDecoder().decode(pdf.slice(0, 8))).toBe("%PDF-1.4");
    const paid = await w.book.order(client, p.id);
    expect(paid?.invoice).toBe(inv!.number);
  });

  it("a failed payment holds spending work and tells the client",
    async () => {
      const w = world();
      const { client, p, ev } = await toPayPage(w);
      await handle(w, ev("evt-f", "failed"));
      expect(await maySpend(w.book, client, keyOf(p)))
        .toMatchObject({ ok: false, code: "payment-failed" });
      const o = await w.book.order(client, p.id);
      expect(o!.notices.map((n) => n.kind)).toEqual(["payment-failed"]);
      expect(await w.book.invoices(client)).toHaveLength(0);
      await handle(w, ev("evt-ok", "paid"));
      expect((await maySpend(w.book, client, keyOf(p))).ok).toBe(true);
    });

  it("a repeated call-back does nothing", async () => {
    const w = world();
    const { client, p, ev } = await toPayPage(w);
    expect(await handle(w, ev("evt-1", "paid")))
      .toEqual({ ok: true, applied: true });
    expect(await handle(w, ev("evt-1", "paid")))
      .toEqual({ ok: true, applied: false });
    expect(await w.book.invoices(client)).toHaveLength(1);
    expect((await w.book.order(client, p.id))!.notices).toHaveLength(1);
  });

  it("a forged call-back is refused and changes nothing", async () => {
    const w = world();
    const { client, p, ev } = await toPayPage(w);
    const body = JSON.stringify(ev("evt-x", "paid"));
    const r = await handleCallback({ book: w.book, pay: w.pay.port,
      supplier: w.supplier, now: w.now }, body, "0".repeat(64));
    expect(r).toMatchObject({ ok: false, code: "bad-signature" });
    expect((await maySpend(w.book, client, keyOf(p))).ok).toBe(false);
    expect(await w.book.invoices(client)).toHaveLength(0);
  });

  it("a call-back for another sum is refused", async () => {
    const w = world();
    const { ev } = await toPayPage(w);
    const r = await handle(w, { ...ev("evt-m", "paid"), amount: 100 });
    expect(r).toMatchObject({ ok: false, code: "amount-mismatch" });
  });

  it("the operator may mark an order paid", async () => {
    const w = world();
    const { client, p } = await toPayPage(w);
    const r = await w.flow.markPaid(client, p.id, "operator-1");
    expect(r.ok).toBe(true);
    expect(await maySpend(w.book, client, keyOf(p)))
      .toEqual({ ok: true, by: "operator" });
  });

  it("two clients' invoices take numbers in one sequence", async () => {
    const w = world();
    const a = await toPayPage(w);
    await handle(w, a.ev("evt-a", "paid"));
    const s = await w.flow.start("two@example.test");
    if (!s.ok) throw new Error();
    await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
    const c = await w.flow.complete({
      mobile: "0500000001",
      email: "two@example.test",
      business: "Dune Studio", terms: w.texts.terms.version,
      privacy: w.texts.privacy.version });
    if (!c.ok) throw new Error();
    await giveRecommendation(w, c.client);
    const o = await w.flow.choose(c.client, "standard", PERIOD);
    if (!o.ok) throw new Error();
    const r = await w.flow.markPaid(c.client, o.order.id, "op");
    expect(r).toEqual({ ok: true, invoice: "INV-operator-own-2026-00002" });
  });
});

describe("only the operator mark opens the gate without payment", () => {
  const spendFor = async (w: ReturnType<typeof world>, client: string,
    patch: Record<string, unknown>) => {
    const { order } = { order: (await w.book.orders(client))[0]! };
    await w.book.saveOrder({ ...order, ...patch } as typeof order);
    return maySpend(w.book, client, keyOf(order));
  };
  it("opens on the operator's mark, naming the operator", async () => {
    const w = world();
    const { client, order } = await signedUp(w);
    await w.flow.markPaid(client, order.id, "operator-1");
    expect(await maySpend(w.book, client, keyOf(order)))
      .toEqual({ ok: true, by: "operator" });
  });
  it("stays shut for a mark on an unpaid order", async () => {
    const w = world();
    const { client } = await signedUp(w);
    expect(await spendFor(w, client, { markedBy: "operator-1" }))
      .toMatchObject({ ok: false, code: "unpaid" });
  });
  it("stays shut for credit, notices, a session or a failed payment",
    async () => {
      const w = world();
      const { client } = await signedUp(w);
      for (const flag of [{ creditFils: 100 }, { session: "cs_trial" },
        { creditedTo: "x" }, { invoice: "INV-1" },
        { state: "payment-failed" }]) {
        const r = await spendFor(w, client, flag);
        expect(r.ok, JSON.stringify(flag)).toBe(false);
      }
    });
  it("stays shut with no order at all", async () => {
    const w = world();
    expect(await maySpend(w.book, "no-client", PERIOD_KEY))
      .toMatchObject({ ok: false, code: "no-order" });
  });
});

describe("the provider's invoice", () => {
  it("is kept on the order after a paid event", async () => {
    const w = world();
    const { client, p, ev } = await toPayPage(w);
    const e = { ...ev("evt-inv", "paid"), invoice: { id: "in_1",
      url: "https://invoice.stripe.com/i/x" } };
    await handle(w, e);
    expect((await w.book.order(client, p.id))?.providerInvoice)
      .toEqual({ id: "in_1", url: "https://invoice.stripe.com/i/x" });
  });
  it("is absent when the event has none", async () => {
    const w = world();
    const { client, p, ev } = await toPayPage(w);
    await handle(w, ev("evt-none", "paid"));
    expect((await w.book.order(client, p.id))?.providerInvoice)
      .toBeUndefined();
  });
});
