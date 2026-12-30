import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { conceptsOf, pickConcept, startAtPick } from
  "../src/server/data/mine-concepts";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, seedPreviews, shownPrint } from "./concept-seed";

// LEDGER 4xm: a pick starts the order at once, with no wait for the
// tick: it puts the same unit a payment puts.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
type Unit = { client: string; kind: string; key: string; payload: unknown };
const units: Unit[] = [];
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
  (w.kit as unknown as { prod: unknown }).prod = { queue: {
    enqueue: async (u: Unit) => {
      units.push(u);
    } } };
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

describe("the pick starts the order (LEDGER 4xm)", () => {
  it("puts nothing when the pick is refused", async () => {
    const r = await pickConcept(w.owner, CLIENT, w.orderId,
      { concept: "idea-9", comments: "",
  print: shownPrint("idea-9") });
    expect(r.ok).toBe(false);
    expect(units).toEqual([]);
  });
  it("puts the start unit at once when the pick is filed", async () => {
    const r = await pickConcept(w.owner, CLIENT, w.orderId,
      { concept: "idea-3", comments: "",
  print: shownPrint("idea-3") });
    expect(r.ok).toBe(true);
    expect(units).toEqual([{ client: CLIENT, kind: "website-order-start",
      key: `pick:${w.orderId}`, payload: { order: w.orderId } }]);
  });
  it("never throws when the queue is down", async () => {
    const dead = { prod: { queue: { enqueue: async () => {
      throw new Error("queue down"); } } } };
    await expect(startAtPick(dead, CLIENT, w.orderId)).resolves
      .toBeUndefined();
  });
  it("the pick is final and in the order file's time at once (4yc)",
    async () => {
      const g = await w.kit.ports.store.get(CLIENT, "concept-pick", w.job);
      expect(g.ok && g.record.lockedAt).toBe(g.ok && g.record.firstAt);
    });
  it("an ask for new ideas filed beside it never hides the pick",
    async () => {
      await w.kit.ports.store.create(CLIENT, "concept-more", { client:
        CLIENT, jobNumber: w.job, seenVersion: 40, why: "x",
        by: { name: "Noor Owner", role: "client" },
        countsAsRevision: false, at: new Date().toISOString() } as never);
      const v = await conceptsOf(w.owner, CLIENT, w.orderId);
      expect(v.ok && v.value.concepts.length).toBe(5);
    });
});
