// A price that changes while a payment page is open: the old page's
// payment still finds its order, and the difference is on record.
import { describe, expect, it } from "vitest";
import { handleCallback, type PayEvent, type PriceTable }
  from "../src";
import { signedUp, world } from "./kit";

const URLS = { success: "/ok", cancel: "/no" };

async function twoPages() {
  const prices: Record<string, number> = { website: 250_000 };
  const w = world({ prices: prices as PriceTable });
  await w.ready;
  const { client, order } = await signedUp(w, "website");
  w.brief.confirmed = true;
  const page = async () => {
    const r = await w.flow.pay(client, order.id, URLS);
    if (!r.ok) throw new Error(r.message);
    return (await w.book.order(client, order.id))!.session!;
  };
  const old = await page();
  prices.website = 300_000;
  const fresh = await page();
  const send = (id: string, session: string, amount: number,
    kind: PayEvent["kind"] = "paid") => {
    const c = w.pay.call({ id, kind, session, client, period: order.id,
      amount, currency: "AED" });
    return handleCallback({ book: w.book, pay: w.pay.port,
      supplier: w.supplier, now: w.now }, c.body, c.signature);
  };
  const get = async () => (await w.book.order(client, order.id))!;
  return { w, client, old, fresh, send, get };
}

describe("paying the page made before a price change", () => {
  it("pays the order at the page's sum and records the difference",
    async () => {
      const t = await twoPages();
      expect(t.fresh).not.toBe(t.old);
      expect(await t.send("evt-old", t.old, 250_000))
        .toEqual({ ok: true, applied: true });
      const o = await t.get();
      expect(o.state).toBe("paid");
      expect(o.grossFils).toBe(250_000);
      expect(o.session).toBe(t.old);
      expect(o.differs).toEqual([{ session: t.old, dueFils: 300_000,
        paidFils: 250_000 }]);
      const [inv] = await t.w.book.invoices(t.client);
      expect(inv!.grossFils).toBe(250_000);
    });
  it("records a second payment of the same order", async () => {
    const t = await twoPages();
    await t.send("evt-new", t.fresh, 300_000);
    expect(await t.send("evt-old", t.old, 250_000))
      .toEqual({ ok: true, applied: true });
    const o = await t.get();
    expect(o.grossFils).toBe(300_000);
    expect(o.differs).toEqual([{ session: t.old, dueFils: 0,
      paidFils: 250_000 }]);
    // the provider's second word on that page adds nothing
    await t.send("evt-old-async", t.old, 250_000);
    expect((await t.get()).differs).toHaveLength(1);
  });
  it("keeps sight of both when the two are paid at once", async () => {
    const t = await twoPages();
    await Promise.all([t.send("evt-a", t.fresh, 300_000),
      t.send("evt-b", t.old, 250_000)]);
    const o = await t.get();
    const other = o.session === t.fresh ? t.old : t.fresh;
    expect(o.state).toBe("paid");
    expect((o.differs ?? []).map((x) => x.session)).toContain(other);
    expect(o.invoice).toBeDefined();
  });
  it("an old page that failed or ran out holds nothing", async () => {
    const t = await twoPages();
    expect(await t.send("evt-x", t.old, 250_000, "expired"))
      .toMatchObject({ ok: false, code: "unknown-session" });
    expect((await t.get()).state).toBe("awaiting-payment");
  });
  it("refuses another sum on the current page, and another currency "
    + "on an old one", async () => {
    const t = await twoPages();
    expect(await t.send("evt-y", t.fresh, 100))
      .toMatchObject({ ok: false, code: "amount-mismatch" });
    const c = t.w.pay.call({ id: "evt-z", kind: "paid", session: t.old,
      client: t.client, period: (await t.get()).id, amount: 250_000,
      currency: "USD" });
    expect(await handleCallback({ book: t.w.book, pay: t.w.pay.port,
      supplier: t.w.supplier, now: t.w.now }, c.body, c.signature))
      .toMatchObject({ ok: false, code: "amount-mismatch" });

  });
});
