// A cancelled payment page: the plan changes at once, the old page is
// closed with the provider, and money on it never opens a second order.
import { describe, expect, it } from "vitest";
import { handleCallback, type PayEvent } from "../src";
import { PERIOD, signedUp, world } from "./kit";

const URLS = { success: "/ok", cancel: "/no" };

async function changed() {
  const w = world();
  const { client, order } = await signedUp(w);
  await w.flow.pay(client, order.id, URLS);
  const old = (await w.book.order(client, order.id))!;
  const next = await w.flow.choose(client, "ambitious", PERIOD);
  const send = (session: string, amount: number,
    kind: PayEvent["kind"] = "paid", id = `evt-${session}-${kind}`) => {
    const c = w.pay.call({ id, kind, session, client, period: order.id,
      amount, currency: "AED" });
    return handleCallback({ book: w.book, pay: w.pay.port,
      supplier: w.supplier, now: w.now }, c.body, c.signature);
  };
  const get = async () => (await w.book.order(client, order.id))!;
  return { w, client, order, old, next, send, get };
}

describe("changing the plan after leaving the payment page", () => {
  it("is taken at once, the old page closed", async () => {
    const t = await changed();
    expect(t.next).toMatchObject({ ok: true,
      order: { tier: "ambitious", state: "awaiting-payment" } });
    expect((await t.get()).closedPages).toEqual([t.old.session]);
    expect(t.w.pay.pending.has(t.old.session!)).toBe(false);
  });
  it("gives a new page, also on going back to the old sum", async () => {
    const t = await changed();
    await t.w.flow.pay(t.client, t.order.id, URLS);
    await t.w.flow.choose(t.client, "standard", PERIOD);
    await t.w.flow.pay(t.client, t.order.id, URLS);
    expect((await t.get()).session).not.toBe(t.old.session);
  });
  it("holds money paid on the closed page and asks no more", async () => {
    const t = await changed();
    const due = t.old.grossFils;
    expect(await t.send(t.old.session!, due))
      .toEqual({ ok: true, applied: true });
    await t.send(t.old.session!, due, "paid", "evt-again");
    const o = await t.get();
    expect(o.state).toBe("awaiting-payment");
<<<<<<< HEAD
    expect(o.held).toMatchObject({ session: t.old.session,
      amountFils: due });
    expect(o.differs).toBeUndefined();
||||||| merged common ancestors
    expect(o.differs).toEqual([{ session: t.old.session, paidFils: due,
      dueFils: o.grossFils - o.creditFils }]);
=======
    expect(o.differs).toEqual([{ session: t.old.session, paidFils: due,
      dueFils: o.grossFils }]);
>>>>>>> origin/claude/w-fourth-join
    expect(await t.send(t.old.session!, due, "expired"))
      .toEqual({ ok: true, applied: false });
<<<<<<< HEAD
    expect(await t.w.flow.pay(t.client, t.order.id, URLS))
      .toMatchObject({ ok: false, code: "paid-waiting" });
||||||| merged common ancestors
    await t.w.flow.pay(t.client, t.order.id, URLS);
    const paid = await t.get();
    await t.send(paid.session!, paid.grossFils - paid.creditFils);
    const done = await t.get();
    expect(done).toMatchObject({ state: "paid", tier: "ambitious" });
    expect(done.differs).toHaveLength(1);
=======
    await t.w.flow.pay(t.client, t.order.id, URLS);
    const paid = await t.get();
    await t.send(paid.session!, paid.grossFils);
    const done = await t.get();
    expect(done).toMatchObject({ state: "paid", tier: "ambitious" });
    expect(done.differs).toHaveLength(1);
>>>>>>> origin/claude/w-fourth-join
    expect((await t.w.book.orders(t.client))
      .filter((x) => x.state === "paid")).toHaveLength(0);
  });
  it("keeps the page when the provider will not close it", async () => {
    const w = world();
    const { client, order } = await signedUp(w);
    await w.flow.pay(client, order.id, URLS);
    w.pay.port.expire = async () => ({ ok: false, code: "timeout",
      message: "no answer" });
    expect(await w.flow.choose(client, "ambitious", PERIOD))
      .toMatchObject({ ok: false, code: "payment-page-open" });
  });
});
