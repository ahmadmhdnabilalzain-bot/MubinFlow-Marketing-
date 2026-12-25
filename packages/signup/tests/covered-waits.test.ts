// LEDGER 5dp: the study credit is money already taken, and still no
// order starts while something of the client's is owed.
import { describe, expect, it } from "vitest";
import { createFlow, storeTiers } from "../src";
import { payByEvent, PERIOD, signedUp, supplier, world } from "./kit";

const URLS = { success: "https://x.test/ok", cancel: "https://x.test/no" };

async function covered(state: { brief: boolean; wait?: string }) {
  const w = world({ fee: "90000.00" });
  await w.ready;
  const { client } = await signedUp(w);
  const s = await w.flow.startStudy(client);
  if (!s.ok || !s.order) throw new Error("no study order");
  await payByEvent(w, client, s.order.id);
  const starts: string[] = [];
  const flow = createFlow({ book: w.book, proof: w.proof.port,
    pay: w.pay.port, supplier, texts: w.texts, now: w.now,
    tiers: storeTiers(w.host.ports.store, w.now),
    studyFee: async () => 9_000_000,
    prices: { "search-optimisation": 100_000 },
    listMissing: async () => state.brief ? [] : ["your brief"],
    readyToPay: async () => state.wait,
    onPaid: async (o) => { starts.push(o.id); } });
  const o = await flow.choose(client, "standard",
    { start: "2027-03-01", days: PERIOD.days }, "search-optimisation");
  if (!o.ok) throw new Error(o.message);
  return { w, flow, client, id: o.order.id, order: o.order, starts };
}

describe("a fully credited order with something still owed", () => {
  it("waits for the brief, then is settled by paying nothing", async () => {
    const state = { brief: false };
    const c = await covered(state);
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
    const c = await covered({ brief: true, wait: "Fill the form first." });
    expect(c.order.state).toBe("awaiting-payment");
    expect(c.starts).toEqual([]);
  });
});
