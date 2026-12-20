import { describe, expect, it } from "vitest";
import {
  handleCallback, marketingPayAsk, marketingPriceOf, marketingPriceTableOf,
  MARKETING_PRICE_TABLE, loadPriceTable,
} from "../src";
import { payByEvent, signedUp, world } from "./kit";
import path from "node:path";
import { fileURLToPath } from "node:url";

// LEDGER 4re, 4qq, 4qs, 4qx: the client pays the full amount, once the
// brief is confirmed and before any concept; the amount is the owner's
// price; the order waits at payment while payments are off or no price
// is set; only the signed provider event makes it paid.
const PRICES = marketingPriceTableOf({ website: "2500.00" });
const here = path.dirname(fileURLToPath(import.meta.url));
const pay = (w: ReturnType<typeof world>, c: string, id: string) =>
  w.flow.pay(c, id, { success: "/ok", cancel: "/no" });

describe("4re: payment is asked only after the brief is confirmed", () => {
  it("refuses while the brief is not confirmed, and makes no page",
    async () => {
      const w = world({ prices: PRICES });
      const { client, order } = await signedUp(w, "website");
      const r = await pay(w, client, order.id);
      expect(r).toMatchObject({ ok: false, code: "brief-not-confirmed" });
      expect(w.pay.pending.size).toBe(0);
    });
  it("asks once the brief is confirmed, for the full price at once",
    async () => {
      const w = world({ prices: PRICES });
      const { client, order } = await signedUp(w, "website");
      w.brief.confirmed = true;
      expect((await pay(w, client, order.id)).ok).toBe(true);
      const page = [...w.pay.pending.values()][0]!;
      expect(page.amount).toBe(250_000);
      expect(page.lines).toHaveLength(1);
      const kept = await w.book.order(client, order.id);
      expect(kept?.grossFils).toBe(250_000);
      expect(kept?.state).toBe("awaiting-payment");
    });
  it("the brief is named first, before payments off or a price", async () => {
    const w = world({ paymentsOn: false });
    const { client, order } = await signedUp(w, "website");
    expect(await w.flow.payState(client, order.id))
      .toMatchObject({ ok: false, code: "brief-not-confirmed" });
  });
});

describe("4qq 4qs: the price table is empty and nothing runs past it",
() => {
  it("the table of the product holds no price", () => {
    expect(Object.keys(MARKETING_PRICE_TABLE)).toEqual([]);
    expect(marketingPriceOf(MARKETING_PRICE_TABLE, "website")).toBeNull();
    expect(Object.keys(loadPriceTable(path.join(here, "..", "texts",
      "prices.json")))).toEqual([]);
  });
  it("waits at payment with no price, brief confirmed or not", async () => {
    const w = world();
    const { client, order } = await signedUp(w, "website");
    w.brief.confirmed = true;
    expect(await pay(w, client, order.id))
      .toMatchObject({ ok: false, code: "no-price" });
    expect(w.pay.pending.size).toBe(0);
  });
  it("waits at payment while payments are off, price set", async () => {
    const w = world({ prices: PRICES, paymentsOn: false });
    const { client, order } = await signedUp(w, "website");
    w.brief.confirmed = true;
    expect(await pay(w, client, order.id))
      .toMatchObject({ ok: false, code: "payments-off" });
    expect(w.pay.pending.size).toBe(0);
  });
  it("a price that is not an amount is no price", () => {
    const t = marketingPriceTableOf({ website: "cheap", logo: "0.00",
      other: 5 });
    expect(Object.keys(t)).toEqual([]);
    expect(marketingPayAsk({ service: "website" }, { briefConfirmed:
      true, paymentsOn: true, prices: t })).toMatchObject({ ok: false,
      code: "no-price" });
  });
});

describe("4qx: paid only by the signed event", () => {
  it("the signed event pays the order in full, with no deposit",
    async () => {
      const w = world({ prices: PRICES });
      const { client, order } = await signedUp(w, "website");
      w.brief.confirmed = true;
      await payByEvent(w, client, order.id);
      const p = await w.book.order(client, order.id);
      expect(p?.state).toBe("paid");
      expect(p!.grossFils - p!.creditFils).toBe(250_000);
    });
  it("an event with a wrong signature pays nothing", async () => {
    const w = world({ prices: PRICES });
    const { client, order } = await signedUp(w, "website");
    w.brief.confirmed = true;
    await pay(w, client, order.id);
    const o = (await w.book.order(client, order.id))!;
    const c = w.pay.call({ id: "evt-x", kind: "paid", session: o.session!,
      client, period: o.id, amount: 250_000, currency: "AED" });
    const done = await handleCallback({ book: w.book, pay: w.pay.port,
      supplier: w.supplier, now: w.now }, c.body, "0".repeat(64));
    expect(done).toMatchObject({ ok: false, code: "bad-signature" });
    expect((await w.book.order(client, order.id))?.state)
      .toBe("awaiting-payment");
  });
});
