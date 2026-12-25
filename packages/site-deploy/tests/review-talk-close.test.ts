// The 30-day close is a close like any other: it waits while a talk
// between agents is not confirmed.
import { describe, expect, it } from "vitest";
import { marketingTalkOpen } from "../../engine/src/marketing/talks";
import { C, DAY, orderWorld } from "./order-kit";

describe("an open talk stops the 30-day close", () => {
  it("leaves the order open, then closes it", async () => {
    const w = await orderWorld(true);
    const talk = marketingTalkOpen({ id: "talk-1", client: C,
      channel: "consult", opener: "copywriter", to: "seo-specialist",
      question: "Is the offer right?" }, "2026-12-01T00:00:00Z");
    const made = await w.store.create(C, "consult", talk as never);
    expect(made.ok).toBe(true);
    w.jump(31 * DAY);
    await w.run();
    const mail = async () => {
      const l = await w.store.list(C, "client-message");
      return l.ok ? l.records.map((r) => r.record.reason) : [];
    };
    expect(await mail()).not.toContain("order-closed");
    const closed = () => [...w.records.keys()]
      .filter((k) => k.startsWith("order-close|"));
    expect(closed()).toEqual([]);
    const was = await w.store.get(C, "consult", "talk-1");
    const done = await w.store.replace(C, "consult",
      { ...talk, state: "confirmed", answer: "Yes.",
        answeredAt: "2026-12-02T00:00:00Z" } as never,
      was.ok ? was.version : 0);
    expect(done).toMatchObject({ ok: true });
    await w.run();
    expect(await mail()).toContain("order-closed");
    expect(closed()).toHaveLength(1);
  });
});
