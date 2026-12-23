import { describe, expect, it } from "vitest";
import { handleCallback } from "../src";
import { keyOf, payByEvent, signedUp, world } from "./kit";

const LATER = { start: "2027-02-05", days: 45 };

async function changed() {
  const w = world();
  await w.ready;
  const a = await signedUp(w);
  const paid = await w.flow.pay(a.client, a.order.id,
    { success: "/ok", cancel: "/no" });
  if (!paid.ok) throw new Error(paid.message);
  const old = (await w.book.order(a.client, a.order.id))!;
  const next = await w.flow.choose(a.client, "standard", LATER,
    undefined, a.order.id);
  if (!next.ok) throw new Error(next.message);
  return { w, client: a.client, old, next: next.order };
}

describe("a changed period closes the old payment page", () => {
  it("closes it at the provider and names the new order", async () => {
    const r = await changed();
    expect(r.w.pay.pending.has(r.old.session!)).toBe(false);
    const old = (await r.w.book.order(r.client, r.old.id))!;
    expect(old.replacedBy).toBe(r.next.id);
    expect(old.session).toBeUndefined();
    expect(old.closedPages).toContain(r.old.session);
    expect(keyOf(r.next)).toBe("2027-02-05-45d");
  });

  it("cannot be paid again, and the new one can", async () => {
    const r = await changed();
    const again = await r.w.flow.pay(r.client, r.old.id,
      { success: "/ok", cancel: "/no" });
    expect(!again.ok && again.code).toBe("order-replaced");
    await payByEvent(r.w, r.client, r.next.id);
    expect((await r.w.book.order(r.client, r.next.id))!.state).toBe("paid");
  });

  it("records money that lands on the old page all the same", async () => {
    const r = await changed();
    const c = r.w.pay.call({ id: "evt-late", kind: "paid",
      session: r.old.session!, client: r.client, period: r.old.id,
      amount: r.old.grossFils, currency: "AED" });
    await handleCallback({ book: r.w.book, pay: r.w.pay.port,
      supplier: r.w.supplier, now: r.w.now }, c.body, c.signature);
    const old = (await r.w.book.order(r.client, r.old.id))!;
    expect(old.state).not.toBe("paid");
    expect(old.differs?.[0]?.paidFils).toBe(r.old.grossFils);
  });

  it("keeps the old order when its page cannot be closed", async () => {
    const w = world();
    await w.ready;
    const a = await signedUp(w);
    await w.flow.pay(a.client, a.order.id,
      { success: "/ok", cancel: "/no" });
    w.pay.port.expire = async () => ({ ok: false, code: "timeout",
      message: "no answer" });
    const n = await w.flow.choose(a.client, "standard", LATER,
      undefined, a.order.id);
    expect(!n.ok && n.code).toBe("payment-page-open");
    expect(await w.book.orders(a.client)).toHaveLength(1);
  });

  it("moves the study credit to the new order", async () => {
    const w = world({ fee: "100.00" });
    await w.ready;
    const a = await signedUp(w);
    await w.flow.startStudy(a.client);
    await payByEvent(w, a.client, `${a.client}-study`);
    const first = await w.flow.choose(a.client, "standard", PERIODISH);
    const n = await w.flow.choose(a.client, "standard", LATER,
      undefined, first.ok ? first.order.id : "");
    expect(n.ok && n.order.creditFils).toBe(10_000);
  });
});

describe("orders that are not a change of dates, and two tabs", () => {
  const urls = { success: "/ok", cancel: "/no" };

  it("leaves a further order's earlier page open", async () => {
    const w = world();
    await w.ready;
    const a = await signedUp(w);
    await w.flow.pay(a.client, a.order.id, urls);
    await w.flow.choose(a.client, "standard", LATER);
    const first = (await w.book.order(a.client, a.order.id))!;
    expect(first.replacedBy).toBeUndefined();
    expect(w.pay.pending.has(first.session!)).toBe(true);
  });

  it("closes a page made while the dates were being changed", async () => {
    const w = world();
    await w.ready;
    const a = await signedUp(w);
    const create = w.pay.port.create.bind(w.pay.port);
    let page = "";
    w.pay.port.create = async (i) => {
      const r = await create(i);
      if (r.ok && !page) {
        page = r.session;
        await w.flow.choose(a.client, "standard", LATER, undefined,
          a.order.id);
      }
      return r;
    };
    const paid = await w.flow.pay(a.client, a.order.id, urls);
    expect(!paid.ok && paid.code).toBe("order-replaced");
    expect(w.pay.pending.has(page)).toBe(false);
    const old = (await w.book.order(a.client, a.order.id))!;
    expect(old.replacedBy).toBeDefined();
    expect(old.session).toBeUndefined();
  });

  it("lets one of two changes at once have the old order", async () => {
    const w = world();
    await w.ready;
    const a = await signedUp(w);
    const other = { start: "2027-04-01", days: 45 };
    const both = await Promise.all([LATER, other].map((p) =>
      w.flow.choose(a.client, "standard", p, undefined, a.order.id)));
    const old = (await w.book.order(a.client, a.order.id))!;
    const winners = both.filter((r) => r.ok && r.order.id
      === old.replacedBy);
    expect(winners).toHaveLength(1);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
  });
});

const PERIODISH = { start: "2026-12-20", days: 45 };
