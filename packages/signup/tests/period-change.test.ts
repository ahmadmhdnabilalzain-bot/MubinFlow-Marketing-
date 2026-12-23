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
  const next = await w.flow.choose(a.client, "standard", LATER);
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
    const n = await w.flow.choose(a.client, "standard", LATER);
    expect(!n.ok && n.code).toBe("payment-page-open");
    expect(await w.book.orders(a.client)).toHaveLength(1);
  });

  it("moves the study credit to the new order", async () => {
    const w = world({ fee: "100.00" });
    await w.ready;
    const a = await signedUp(w);
    await w.flow.startStudy(a.client);
    await payByEvent(w, a.client, `${a.client}-study`);
    await w.flow.choose(a.client, "standard", PERIODISH);
    const n = await w.flow.choose(a.client, "standard", LATER);
    expect(n.ok && n.order.creditFils).toBe(10_000);
  });
});

const PERIODISH = { start: "2026-12-20", days: 45 };
