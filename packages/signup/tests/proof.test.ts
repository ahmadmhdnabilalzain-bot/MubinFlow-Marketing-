import { describe, expect, it } from "vitest";
import {
  buildPdf, handleCallback, invoiceText, maySpend, type PayEvent,
} from "../src";
import { signedUp, world } from "./kit";

async function toPayPage(w: ReturnType<typeof world>) {
  const { client, period } = await signedUp(w);
  const r = await w.flow.pay(period.id, { success: "/ok", cancel: "/no" });
  if (!r.ok) throw new Error(r.message);
  const p = w.book.periods.get(period.id)!;
  const ev = (id: string, kind: PayEvent["kind"]): PayEvent => ({ id,
    kind, session: p.session!, client: client.id, period: p.id,
    amount: p.order.gross, currency: "AED" });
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
    expect(client.acceptance.terms).toBe("placeholder-0");
    expect(client.acceptance.at).toBe("2026-12-07T09:00:00.000Z");
    expect(maySpend(w.book, client.id, p.month).ok).toBe(false);
    const r = await handle(w, ev("evt-1", "paid"));
    expect(r).toEqual({ ok: true, applied: true });
    expect(maySpend(w.book, client.id, p.month))
      .toEqual({ ok: true, by: "payment" });
    const inv = [...w.book.invoices.values()][0]!;
    expect(inv.number).toBe("INV-operator-own-2026-00001");
    expect(inv.net + inv.vat.amount).toBe(inv.gross);
    expect(inv.title).toBe("Tax invoice");
    const pdf = buildPdf(invoiceText(inv));
    expect(new TextDecoder().decode(pdf.slice(0, 8))).toBe("%PDF-1.4");
  });

  it("a failed payment holds spending work and tells the client",
    async () => {
      const w = world();
      const { client, p, ev } = await toPayPage(w);
      await handle(w, ev("evt-f", "failed"));
      const g = maySpend(w.book, client.id, p.month);
      expect(g).toMatchObject({ ok: false, code: "payment-failed" });
      expect(w.book.notices.map((n) => n.kind)).toEqual(["payment-failed"]);
      expect(w.book.invoices.size).toBe(0);
      // a later payment of the same period still opens it
      await handle(w, ev("evt-ok", "paid"));
      expect(maySpend(w.book, client.id, p.month).ok).toBe(true);
    });

  it("a repeated call-back does nothing", async () => {
    const w = world();
    const { ev } = await toPayPage(w);
    expect(await handle(w, ev("evt-1", "paid")))
      .toEqual({ ok: true, applied: true });
    expect(await handle(w, ev("evt-1", "paid")))
      .toEqual({ ok: true, applied: false });
    expect(w.book.invoices.size).toBe(1);
    expect(w.book.notices).toHaveLength(1);
  });

  it("a forged call-back is refused and changes nothing", async () => {
    const w = world();
    const { client, p, ev } = await toPayPage(w);
    const body = JSON.stringify(ev("evt-x", "paid"));
    const r = await handleCallback({ book: w.book, pay: w.pay.port,
      supplier: w.supplier, now: w.now }, body, "0".repeat(64));
    expect(r).toMatchObject({ ok: false, code: "bad-signature" });
    expect(maySpend(w.book, client.id, p.month).ok).toBe(false);
    expect(w.book.invoices.size).toBe(0);
  });

  it("a call-back for another sum is refused", async () => {
    const w = world();
    const { ev } = await toPayPage(w);
    const r = await handle(w, { ...ev("evt-m", "paid"), amount: 100 });
    expect(r).toMatchObject({ ok: false, code: "amount-mismatch" });
  });

  it("the operator may mark a period paid", async () => {
    const w = world();
    const { client, p } = await toPayPage(w);
    const r = w.flow.markPaid(p.id, "operator-1");
    expect(r.ok).toBe(true);
    expect(maySpend(w.book, client.id, p.month))
      .toEqual({ ok: true, by: "operator" });
  });
});
