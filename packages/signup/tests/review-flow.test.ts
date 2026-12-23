// W-REVIEW signup-intake: bugs found reading flow.ts cold.
import { describe, expect, it } from "vitest";
import { handleCallback } from "../src";
import {
  giveRecommendation, PERIOD, signedUp, world, zeroPriced,
} from "./kit";

const URLS = { success: "/ok", cancel: "/no" };

describe("re-choosing a period after a payment page was made", () => {
  it("keeps the session, so a payment on the open page is still seen",
    async () => {
      const w = world();
      await w.ready;
      const { client, order } = await signedUp(w);
      const made = await w.flow.pay(client, order.id, URLS);
      if (!made.ok) throw new Error(made.message);
      const before = (await w.book.order(client, order.id))!;
      // the client goes back and picks the same tier and period again
      const again = await w.flow.choose(client, "standard", PERIOD);
      if (!again.ok) throw new Error(again.message);
      expect(again.order.session).toBe(before.session);
      // the payment page that was already open is paid
      const c = w.pay.call({ id: "evt-late", kind: "paid",
        session: before.session!, client, period: order.id,
        amount: before.grossFils - before.creditFils, currency: "AED" });
      const done = await handleCallback({ book: w.book, pay: w.pay.port,
        supplier: w.supplier, now: w.now }, c.body, c.signature);
      expect(done).toMatchObject({ ok: true, applied: true });
      expect((await w.book.order(client, order.id))!.state).toBe("paid");
    });
});

describe("a change of sum while a payment page is open", () => {
  it("refuses a different tier, and keeps the open page, while the "
    + "provider will not close it", async () => {
    const w = world();
    w.pay.port.expire = async () => ({ ok: false, code: "timeout",
      message: "no answer" });
    await w.ready;
    const { client, order } = await signedUp(w);
    await w.flow.pay(client, order.id, URLS);
    const before = (await w.book.order(client, order.id))!;
    const r = await w.flow.choose(client, "lean", PERIOD);
    expect(r).toMatchObject({ ok: false, code: "payment-page-open" });
    const after = (await w.book.order(client, order.id))!;
    expect(after.session).toBe(before.session);
    expect(after.grossFils).toBe(before.grossFils);
  });
  it("lets the client choose again once the page has failed",
    async () => {
      const w = world();
      await w.ready;
      const { client, order } = await signedUp(w);
      await w.flow.pay(client, order.id, URLS);
      const open = (await w.book.order(client, order.id))!;
      const c = w.pay.call({ id: "evt-x", kind: "failed",
        session: open.session!, client, period: order.id,
        amount: open.grossFils, currency: "AED" });
      await handleCallback({ book: w.book, pay: w.pay.port,
        supplier: w.supplier, now: w.now }, c.body, c.signature);
      const r = await w.flow.choose(client, "lean", PERIOD);
      expect(r.ok).toBe(true);
    });
});

describe("an order of nothing", () => {
  it("a tier priced at 0.00 is not an order, so it is never paid free",
    async () => {
      const w = world();
      await w.ready;
      const s = await w.flow.start("zero@example.test");
      if (!s.ok) throw new Error(s.message);
      await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
      const c = await w.flow.complete({ mobile: "0500000002",
        email: "zero@example.test", proof: s.proof, business: "Zero Cafe",
        terms: w.texts.terms.version, privacy: w.texts.privacy.version });
      if (!c.ok) throw new Error(c.message);
      await giveRecommendation(w, c.client, zeroPriced);
      const o = await w.flow.choose(c.client, "standard", PERIOD);
      expect(o).toMatchObject({ ok: false, code: "bad-tier" });
      expect(await w.book.orders(c.client)).toEqual([]);
    });
});

describe("a social service is sold by the month at the gate (4uo)", () => {
  it("a day count sent for organic-social still orders the whole month",
    async () => {
      const w = world();
      await w.ready;
      const { client } = await signedUp(w);
      // the checkout form sends a start and a number of days
      const o = await w.flow.choose(client, "standard",
        { start: "2026-12-20", days: 10 }, "organic-social");
      if (!o.ok) throw new Error(o.message);
      expect(o.order.period).toEqual({ start: "2026-12-20",
        end: "2027-01-19", days: 31 });
    });
});
