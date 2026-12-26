// What the server says of an order, on real records: each state an
// order can be in, and the one step its page would take now.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketingCloseForSilence } from "@payroll/marketing/marketing";
import { payNeed, truthOf } from
  "../src/server/data/order-truth";
import { payOrder } from "./concept-seed";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld({ list: true }); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const truth = async (w: W, state = "awaiting-payment") =>
  (await truthOf(w.owner, CLIENT, [{ id: w.orderId, state }]))
    .get(w.orderId)!;
const checkout = (w: W) => `/checkout/${CLIENT}?order=${w.orderId}`;

describe("the truth of an order", () => {
  it("unpaid with its brief: payment is the step", async () => {
    const t = await truth(w);
    expect(t.payable).toBe(true);
    expect(t.step).toMatchObject({ id: "payment", href: checkout(w) });
    expect(await payNeed(w.owner, CLIENT, w.orderId)).toBeUndefined();
  });
  it("refunded: no step", async () => {
    expect((await truth(w, "refunded")).step).toBeNull();
  });
  it("paid: nothing to pay, and no payment step", async () => {
    await payOrder(w.kit, w.orderId);
    const t = await truth(w, "paid");
    expect(t.payable).toBe(false);
    expect(t.step?.id).not.toBe("payment");
    expect(t.ended).toBeUndefined();
  });
  it("closed for silence: ended, and no step", async () => {
    const r = await w.kit.ports.store.transaction(CLIENT, (tx) =>
      marketingCloseForSilence(tx, () => new Date().toISOString(),
        { client: CLIENT, job: w.job,
          by: { kind: "system", id: "test" } }));
    expect(r.ok).toBe(true);
    const t = await truth(w, "paid");
    expect(t).toMatchObject({ ended: "closed", step: null });
  });
});
