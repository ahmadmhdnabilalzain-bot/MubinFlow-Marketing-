// A checkout that would refuse, on real records: the brief first, then
// the price. Nothing is called payable on the way.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { payNeed, payableNow, truthOf } from
  "../src/server/data/order-truth";
import { jobOf } from "../src/server/data/mine-job";
import { CLIENT, jobWorld, seedBrief } from "./job-world";

let w: Awaited<ReturnType<typeof jobWorld>>;
beforeAll(async () => {
  w = await jobWorld({ list: true, brief: false, price: false });
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const truth = async () => (await truthOf(w.owner, CLIENT,
  [{ id: w.orderId, state: "awaiting-payment" }])).get(w.orderId)!;
const payable = () => payableNow(CLIENT, w.orderId, "awaiting-payment");

describe("an order the checkout refuses", () => {
  it("brief unconfirmed: no payment is offered, the brief first",
    async () => {
      expect(await payable()).toBe(false);
      const t = await truth();
      expect(t.payable).toBe(false);
      expect(t.step?.href ?? null).toBeNull();
<<<<<<< HEAD
      const need = await payNeed(w.owner, CLIENT, w.orderId);
||||||| merged common ancestors
      const need = await payNeed(w.owner, CLIENT, w.orderId);
      expect(need?.code).toBe("brief-not-confirmed");
=======
      const need = await payNeed(CLIENT, w.orderId);
>>>>>>> origin/claude/w-fourth-join
      expect(need?.code).toBe("list-not-complete");
      expect(need?.href).toMatch(/^\/client\/(brief|chat)/);
      const job = await jobOf(w.owner, CLIENT, w.job);
      expect(job.ok && job.value.need).toEqual(need);
    });
  it("no price: not payable, with nothing to do", async () => {
    await seedBrief(w.kit, w.job, w.orderId);
    expect(await payable()).toBe(false);
    expect((await truth()).payable).toBe(false);
    expect(await payNeed(CLIENT, w.orderId))
      .toEqual({ code: "no-price", href: null });
  });
});
