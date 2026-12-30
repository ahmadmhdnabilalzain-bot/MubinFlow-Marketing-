// A row the order net filed is closed only by the rule that filed it: the
// payment rule does not close a client wait, and the reminder is one row.
import { describe, expect, it } from "vitest";
import { marketingRowAtPerson } from "@payroll/engine/marketing";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { escalateAlarms } from "../src/figures-alarm";
import { orderNet } from "../src/order-net";
import { memoryRecords } from "../src/records";

const C = "demo";
const at = (h: number) => new Date(Date.parse("2026-01-05T00:00:00.000Z")
  + h * 3_600_000).toISOString();

/** A paid sign-up order beside the record of each machine that holds it. */
async function paid(kinds: [string, object][]) {
  const real = marketingMemoryStore();
  const order = { id: "o1", state: "paid", paidAt: at(0),
    service: "logo-identity" };
  const store = { ...real, list: async (c: string, k: never, f?: never) =>
    k === ("signup-order" as never)
      ? { ok: true, records: [{ record: order }] } : real.list(c, k, f) };
  const records = memoryRecords();
  for (const [kind, rec] of kinds) await records.put(kind, `${C}/o1`, rec);
  const env = { records, ports: {}, owner: "t",
    host: { ports: { store } } } as never;
  const row = async () => {
    const l = await real.list(C, "alarm");
    return (l.ok ? l.records.map((r) => r.record) : []) as any[];
  };
  return { env, records, order, store: real, row };
}

async function hourly(w: Awaited<ReturnType<typeof paid>>, from: number,
  to: number) {
  const { env, store } = w;
  for (let h = from; h <= to; h += 1) {
    await escalateAlarms({ store, now: async () => at(h) } as never, C);
    await orderNet(env, C, at(h));
  }
}

const PICK: [string, object][] = [["logo-order",
  { step: "pick", since: at(0) }]];

describe("the order net's rows", () => {
  it("a client wait is one row, never reopened", async () => {
    const w = await paid(PICK);
    await hourly(w, 0, 24 * 6);
    const [r, ...more] = await w.row();
    expect(more).toEqual([]);
    expect(r.history ?? []).toEqual([]);
    expect(r.closedAt).toBeUndefined();
    expect(r.raisedAt).toBe(at(72));
    expect(r.figures).toBe("order o1 stands still at pick: waiting for the "
      + "client since 2026-01-05: remind them.");
  });
  it("its hand-up clock runs: sent up once, then a person's", async () => {
    const w = await paid(PICK);
    await hourly(w, 0, 24 * 5);
    const [first] = await w.row();
    await hourly(w, 24 * 5 + 1, 24 * 9);
    const [r] = await w.row();
    expect(first.escalatedAt).toBeDefined();
    expect(r.escalatedAt).toBe(first.escalatedAt);
    expect(marketingRowAtPerson(r, at(24 * 9))).toBe(true);
  });
  it("the row still closes when the work moves on", async () => {
    const w = await paid(PICK);
    await hourly(w, 0, 80);
    await w.records.put("logo-order", `${C}/o1`,
      { step: "done", since: at(80), closed: true });
    await orderNet(w.env, C, at(81));
    const [r] = await w.row();
    expect(r.closedAt).toBe(at(81));
  });
  it("a row filed before any machine closes once one begins", async () => {
    const w = await paid([]);
    await hourly(w, 0, 2);
    expect((await w.row())[0].figures).toContain("no machine has begun it");
    await w.records.put("logo-order", `${C}/o1`,
      { step: "done", since: at(2), closed: true });
    await orderNet(w.env, C, at(3));
    expect((await w.row())[0].closedWhy).toBe("its work has begun");
  });
  it("an unbegun order that is no longer paid for loses its row",
    async () => {
      const w = await paid([]);
      await hourly(w, 0, 2);
      w.order.state = "cancelled";
      await orderNet(w.env, C, at(3));
      expect((await w.row())[0].closedAt).toBe(at(3));
    });
  it("another machine of the same order leaves the row be", async () => {
    const w = await paid([...PICK, ["schedule-order",
      { step: "done", since: at(0), failures: {}, planned: {}, sent: {},
        approvals: {} }]]);
    await hourly(w, 0, 24 * 5);
    const [r] = await w.row();
    expect(r.history ?? []).toEqual([]);
    expect(r.closedAt).toBeUndefined();
  });
});
