import { describe, expect, it } from "vitest";
import { orderStarter, type OrderMachine } from "../src/order-machines";
import { BUILD_DONE } from "../src/owner-site";

// An order may be paid in more than one verified event (a part, then the
// rest): the starter hands the machine each distinct event once.
const ev = (id: string, amountFils: number) => ({ record: { id, order: "o1",
  kind: "paid", amountFils } });
function rig(events: ReturnType<typeof ev>[]) {
  const calls: { id: string; amountFils: number }[] = [];
  const m: OrderMachine = { id: "x", owns: () => true,
    async paid(p) { calls.push(p.event);
      return { ok: true, ...(calls.length === 1 ? { first: "step-a" }
        : {}) }; } };
  // the launch lock is open (4cg; paid-lock.test holds the closed one)
  const h = { launch: BUILD_DONE,
    time: { iso: () => "2026-12-20T09:00:00Z" },
    ports: { store: {
      get: async () => ({ ok: true,
        record: { service: "web", state: "paid" } }),
      list: async () => ({ ok: true, records: events }) } } };
  return { calls, start: orderStarter(h as never, [m]) };
}

describe("orderStarter: every distinct paid event, once each", () => {
  it("applies the first and the second payment of an order", async () => {
    const r = rig([ev("e1", 100), ev("e2", 250)]);
    expect(await r.start("c1", "o1")).toMatchObject({ ok: true,
      first: "step-a" });
    expect(r.calls).toEqual([{ id: "e1", amountFils: 100 },
      { id: "e2", amountFils: 250 }]);
  });
  it("hands a repeated event id to the machine once", async () => {
    const r = rig([ev("e1", 100), ev("e1", 100), ev("e2", 5)]);
    await r.start("c1", "o1");
    expect(r.calls.map((c) => c.id)).toEqual(["e1", "e2"]);
  });
  it("says nothing is paid when no event is on record", async () => {
    const r = rig([]);
    expect(await r.start("c1", "o1")).toMatchObject({ ok: true,
      message: expect.stringMatching(/nothing is paid/) });
    expect(r.calls).toEqual([]);
  });
});
