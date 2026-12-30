// LEDGER 5dp, 5ca: an order with nothing to pay (a practice order at 0)
// waits for the list like any other, and is handed over once.
import { describe, expect, it } from "vitest";
import { createFlow, storeTiers } from "../src";
import { PERIOD, signedUp, supplier, world } from "./kit";

const URLS = { success: "https://x.test/ok", cancel: "https://x.test/no" };

async function free(state: { brief: boolean; wait?: string }) {
  const w = world();
  const { client } = await signedUp(w);
  const starts: string[] = [];
  const flow = createFlow({ book: w.book, proof: w.proof.port,
    pay: w.pay.port, supplier, texts: w.texts, now: w.now,
    tiers: storeTiers(w.host.ports.store, w.now),
    prices: {}, practice: async () => true,
    listMissing: async () => state.brief ? [] : ["your brief"],
    readyToPay: async () => state.wait,
    onPaid: async (o) => { starts.push(o.id); } });
  const o = await flow.choose(client, "standard",
    { start: "2027-03-01", days: PERIOD.days }, "search-optimisation");
  if (!o.ok) throw new Error(o.message);
  return { w, flow, client, id: o.order.id, order: o.order, starts };
}

describe("a practice order at 0 with something still owed", () => {
  it("waits for the list, then opens with no payment", async () => {
    const state = { brief: false };
    const c = await free(state);
    expect(c.order.state).toBe("awaiting-payment");
    expect(c.starts).toEqual([]);
    expect(await c.flow.pay(c.client, c.id, URLS))
      .toMatchObject({ ok: false, code: "list-not-complete" });
    state.brief = true;
    const paid = await c.flow.pay(c.client, c.id, URLS);
    expect(paid).toMatchObject({ ok: true, url: URLS.success });
    expect((await c.w.book.order(c.client, c.id))?.state).toBe("paid");
    expect(c.starts).toEqual([c.id]);
  });

  it("waits for a form that is not filled", async () => {
    const c = await free({ brief: true, wait: "Fill the form first." });
    expect(c.order.state).toBe("awaiting-payment");
    expect(c.starts).toEqual([]);
  });
});
