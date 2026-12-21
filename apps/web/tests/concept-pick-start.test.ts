import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { pickConcept } from "../src/server/data/mine-concepts";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, seedPreviews } from "./concept-seed";

// LEDGER 4xm: a pick starts the order at once, with no wait for the
// tick: it puts the same unit a payment puts.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
type Unit = { client: string; kind: string; key: string; payload: unknown };
const units: Unit[] = [];
let down = false;
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
  (w.kit as unknown as { prod: unknown }).prod = { queue: {
    enqueue: async (u: Unit) => {
      if (down) throw new Error("queue down");
      units.push(u);
    } } };
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

describe("the pick starts the order (LEDGER 4xm)", () => {
  it("puts nothing when the pick is refused", async () => {
    const r = await pickConcept(w.owner, CLIENT, w.orderId,
      { concept: "idea-9", comments: "" });
    expect(r.ok).toBe(false);
    expect(units).toEqual([]);
  });
  it("puts the start unit at once when the pick is filed", async () => {
    const r = await pickConcept(w.owner, CLIENT, w.orderId,
      { concept: "idea-3", comments: "" });
    expect(r.ok).toBe(true);
    expect(units).toEqual([{ client: CLIENT, kind: "website-order-start",
      key: `pick:${w.orderId}`, payload: { order: w.orderId } }]);
  });
  it("keeps the pick filed when the queue is down", async () => {
    down = true;
    const r = await pickConcept(w.owner, CLIENT, w.orderId,
      { concept: "idea-1", comments: "again" });
    expect(r.ok).toBe(true);
    const g = await w.kit.ports.store.get(CLIENT, "concept-pick", w.job);
    expect(g.ok && g.record.pick).toBe("idea-1");
  });
});
