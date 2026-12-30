// Every service at sign-up: money that lands while the client's list is
// short is held, and the work starts by itself, once, when it is whole.
// The real list door over the store, no stand-in for it.
import { describe, expect, it } from "vitest";
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import {
  createFlow, finishPaid, handleCallback, priceKeyOf, storeListMissing,
  storeTiers, type Order,
} from "../src";
import { PERIOD, signedUp, supplier, world } from "./kit";
import { giveList } from "./list-kit";

const PRICES = Object.fromEntries([...MARKETING_SIGNUP_SERVICES,
  priceKeyOf({ service: "organic-social", package: 1 })!]
  .map((s) => [s, 100_000]));

describe.each([...MARKETING_SIGNUP_SERVICES])("%s", (service) => {
  it("is held while short, then starts once by itself", async () => {
    const w = world();
    const { client } = await signedUp(w);
    const started: Order[] = [];
    const deps = { book: w.book, pay: w.pay.port, supplier, now: w.now,
      onPaid: async (o: Order) => { started.push(o); } };
    const flow = createFlow({ ...deps, proof: w.proof.port,
      texts: w.texts, tiers: storeTiers(w.host.ports.store, w.now),
      studyFee: async () => null, prices: PRICES,
      listMissing: storeListMissing(w.host.ports.store) });
    const chosen = await flow.choose(client, "standard",
      { start: "2027-03-01", days: PERIOD.days }, service);
    if (!chosen.ok) throw new Error(chosen.message);
    const id = chosen.order.id;
    await flow.stampPackage(client, id, 1);
    // an ads order also owes the client's yes to its monthly budget
    if (service === "paid-social") {
      await w.book.amend(client, id, { adYes: { aed: 1000, by: client,
        at: w.now().toISOString(), hash: "a".repeat(64) } });
    }
    const give = (without: string[]) =>
      giveList(w.host.ports.store, client, id, service, without);
    await give([]);
    const page = await flow.pay(client, id,
      { success: "/ok", cancel: "/no" });
    if (!page.ok) throw new Error(page.message);
    const order = (await w.book.order(client, id))!;
    await give(["approver"]);
    const call = { ...deps, owed: flow.owed };
    const c = w.pay.call({ id: "evt-1", kind: "paid",
      session: order.session!, client, period: id,
      amount: order.grossFils, currency: "AED" });
    expect((await handleCallback(call, c.body, c.signature)).ok).toBe(true);
    expect((await w.book.order(client, id))!.held)
      .toMatchObject({ missing: true });
    await finishPaid(call, client, id);
    expect(started).toEqual([]);
    await give([]);
    await finishPaid(call, client, id);
    await finishPaid(call, client, id);
    expect(started.map((o) => o.service)).toEqual([service]);
    expect((await w.book.order(client, id))!.state).toBe("paid");
  });
});
