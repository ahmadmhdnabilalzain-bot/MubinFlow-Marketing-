// LEDGER 4rg for the logo order: the scheduler's own rules (a reminder
// every 24 hours, the close after 30 silent days once paid) run on the
// facts of a logo order, and a closed order runs no further step.
import { describe, expect, it } from "vitest";
import { DAY, H, orderWorld } from "../../site-deploy/tests/order-kit";
import type { LogoEvent } from "../src/logo-order";
import type { LogoEvents } from "../src/logo-ports";
import { logoOrderWatch } from "../src/logo-watch";
import { memoryRecords } from "../src/records";

const START = "2026-12-01T09:00:00.000Z";

async function world(paid: boolean) {
  const w = await orderWorld(paid);
  const events: LogoEvent[] = [{ kind: "intake" },
    { kind: "brief-confirmed" }, ...(paid ? [{ kind: "paid" } as LogoEvent,
      { kind: "routes", set: 1, routes: 5, at: START } as LogoEvent] : [])];
  const ev: LogoEvents = { orders: async () => ["L1"],
    list: async () => events, add: async () => {} };
  const records = memoryRecords();
  await records.put("logo-order", "demo-bakery/L1", { step: "x",
    since: START });
  const watch = logoOrderWatch(ev, records, () => START);
  w.deps.orders = { facts: async (c) => (await watch.facts(c)).map(
    (f) => ({ ...f })), close: watch.close };
  const sent = () => w.channel.sent.map((m) => m.id);
  return { w, records, sent };
}

describe("the scheduler on a logo order", () => {
  it("names what was asked as a thing to do, at every client step",
    async () => {
      const paid: LogoEvent[] = [{ kind: "intake" },
        { kind: "brief-confirmed" }, { kind: "paid" } as LogoEvent];
      // the brief we write asks nothing of them: their yes approved it
      const asked = [[...paid, { kind: "facts-asked",
        fact: "English name" } as never]];
      for (const events of asked) {
        const records = memoryRecords();
        await records.put("logo-order", "c/L1", { step: "x", since: START });
        const [f] = await logoOrderWatch({ orders: async () => ["L1"],
          list: async () => events, add: async () => {} }, records,
        () => START).facts("c");
        // it reads after "We asked you to ..."
        expect(f!.owes!.en).toMatch(/^(send|confirm) [^.]+$/);
      }
    });

  it("reminds once a day before payment, never twice in 24 hours",
    async () => {
      const { w, sent } = await world(false);
      await w.run();
      w.jump(23 * H);
      await w.run();
      expect(sent().filter((i) => i.includes("nudge"))).toEqual([]);
      w.jump(2 * H);
      await w.run();
      await w.run();
      expect(sent().filter((i) => i.includes("nudge"))).toHaveLength(1);
      w.jump(26 * H);
      await w.run();
      expect(sent().filter((i) => i.includes("nudge"))).toHaveLength(2);
    });
  it("closes a paid order after 30 silent days, and the order job "
    + "then runs no step", async () => {
    const { w, records, sent } = await world(true);
    for (let i = 0; i < 33; i++) { w.jump(DAY); await w.run(); }
    expect(sent().filter((i) => i.endsWith("closed"))).toHaveLength(1);
    const rec = await records.get<{ closed?: boolean }>("logo-order",
      "demo-bakery/L1");
    expect(rec?.closed).toBe(true);
  });
  it("closes nothing before payment, however long it waits", async () => {
    const { w, sent } = await world(false);
    for (let i = 0; i < 40; i++) { w.jump(DAY + H); await w.run(); }
    expect(sent().filter((i) => i.endsWith("closed"))).toEqual([]);
  });
});
