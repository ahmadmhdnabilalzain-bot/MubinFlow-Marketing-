// An order the study credit covers whole is paid by the money already
// taken: it has that payment on record and its work starts, once.
import { describe, expect, it } from "vitest";
import { createFlow } from "../src";
import { settleCovered } from "../src/by-credit";
import { payByEvent, PERIOD, signedUp, world } from "./kit";

describe("an order covered whole by the study credit", () => {
  it("is handed over once, with the credit as its payment", async () => {
    const w = world({ fee: "90000.00" });
    await w.ready;
    const { client } = await signedUp(w);
    const s = await w.flow.startStudy(client);
    if (!s.ok || !s.order) throw new Error("no study order");
    await payByEvent(w, client, s.order.id);
    const starts: string[] = [];
    const flow = createFlow({ book: w.book, proof: w.proof.port,
      pay: w.pay.port, supplier: w.supplier, texts: w.texts, now: w.now,
      tiers: (await import("../src")).storeTiers(w.host.ports.store,
        w.now), studyFee: async () => 9_000_000,
      briefConfirmed: async () => true,
      prices: { "search-optimisation": 100_000 },
      onPaid: async (o) => { starts.push(o.id); } });
    const o = await flow.choose(client, "standard",
      { start: "2027-03-01", days: PERIOD.days }, "search-optimisation");
    if (!o.ok) throw new Error(o.message);
    expect(o.order.state).toBe("paid");
    expect(starts).toEqual([o.order.id]);
    expect(o.order.startedAt).toBeDefined();
    const pays = await w.host.ports.store.list(client, "signup-payment",
      (p) => p.order === o.order.id);
    expect(pays.ok && pays.records.map((r) => r.record.amountFils))
      .toEqual([o.order.creditFils]);
  });

  it("is never marked paid when the credit covers only a part", async () => {
    const w = world({ fee: "900.00" });
    await w.ready;
    const { client } = await signedUp(w);
    const s = await w.flow.startStudy(client);
    if (!s.ok || !s.order) throw new Error("no study order");
    const said = await settleCovered({ book: w.book, now: w.now,
      supplier: w.supplier } as never)(client, s.order.id);
    expect(said).toMatchObject({ ok: false, code: "not-covered" });
    expect((await w.book.order(client, s.order.id))?.state)
      .not.toBe("paid");
  });
});
