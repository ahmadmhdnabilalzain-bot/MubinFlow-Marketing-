import { describe, expect, it } from "vitest";
import { createFlow, handleCallback } from "../src";
import { SERVICE, signedUp, supplier, world } from "./kit";

const URLS = { success: "/ok", cancel: "/no" };
const FIRST = { start: "2027-03-01", days: 30 };
const NEWER = { start: "2027-05-05", days: 30 };

/** A practice client's priceless order, its dates changed at the very
 * moment the free order is being opened. */
async function raced() {
  const w = world();
  const { client } = await signedUp(w);
  const flow = createFlow({ book: w.book, proof: w.proof.port,
    pay: w.pay.port, supplier, texts: w.texts, now: w.now, prices: {},
    practice: async () => true, listMissing: async () => [] });
  const first = await flow.choose(client, FIRST, SERVICE);
  if (!first.ok) throw new Error(first.message);
  const id = first.order.id;
  const amend = w.book.amend.bind(w.book);
  let changed = "";
  let seen = false;
  w.book.amend = async (c, i, more) => {
    if (!seen && typeof more !== "function" && "lines" in more) {
      seen = true;
      const next = await flow.choose(client, NEWER, SERVICE, id);
      if (next.ok) changed = next.order.id;
    }
    return amend(c, i, more);
  };
  const r = await flow.pay(client, id, URLS);
  return { w, flow, client, id, changed, r };
}

const state = async (x: Awaited<ReturnType<typeof raced>>, id: string) =>
  (await x.w.book.order(x.client, id))!.state;

describe("a free order replaced while it opens", () => {
  it("is not marked paid, and the client is sent on", async () => {
    const x = await raced();
    const old = (await x.w.book.order(x.client, x.id))!;
    expect(old.replacedBy).toBe(x.changed);
    expect(old.state).toBe("awaiting-payment");
    expect(!x.r.ok && x.r.code).toBe("order-replaced");
    const opened = await x.flow.pay(x.client, x.changed, URLS);
    expect(opened.ok).toBe(true);
    expect(await state(x, x.changed)).toBe("paid");
  });

  it("kept no payment: the old dates can be chosen again", async () => {
    const x = await raced();
    const back = await x.flow.choose(x.client, FIRST, SERVICE, x.changed);
    expect(back.ok).toBe(true);
    const opened = await x.flow.pay(x.client, x.id, URLS);
    expect(opened.ok).toBe(true);
    expect(await state(x, x.id)).toBe("paid");
  });
});

describe("card money that lands while the dates are changing", () => {
  it("opens the old order and refuses the change", async () => {
    const w = world();
    const { client, order } = await signedUp(w);
    await w.flow.pay(client, order.id, URLS);
    const page = (await w.book.order(client, order.id))!;
    w.pay.port.expire = async () => {
      const c = w.pay.call({ id: "evt-mid", kind: "paid",
        session: page.session!, client, period: order.id,
        amount: page.grossFils, currency: "AED" });
      await handleCallback({ book: w.book, pay: w.pay.port, supplier,
        now: w.now }, c.body, c.signature);
      // as a provider that says yes all the same
      return { ok: true };
    };
    const next = await w.flow.choose(client, NEWER, SERVICE, order.id);
    expect(!next.ok && next.code).toBe("order-replaced");
    const old = (await w.book.order(client, order.id))!;
    expect(old.state).toBe("paid");
    expect(old.replacedBy).toBeUndefined();
    expect(await w.book.orders(client)).toHaveLength(1);
  });
});
