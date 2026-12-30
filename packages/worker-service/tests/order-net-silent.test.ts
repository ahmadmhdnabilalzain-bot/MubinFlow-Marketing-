// An agent that stays silent is asked again for ever, and the team hears
// of it: one row after its third silence, the same row on every later day,
// closed by itself once the agent is back. No try is counted for it.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { runSlot, type JobEnv } from "../src/jobs";
import { orderNet } from "../src/order-net";
import { memoryRecords } from "../src/records";
import { unanswered } from "../src/search-quiet";

const C = "demo";
const START = Date.parse("2026-01-05T00:00:00.000Z");

/** An order whose seat is silent until hour `back`, walked in ticks of
 * ten minutes; the open rows after each tick. */
async function walk(kind: string, back: number, hours: number) {
  const store = marketingMemoryStore();
  const records = memoryRecords();
  const yes = async () => ({ ok: true, lease: {} });
  Object.assign(store, { acquireRunLease: yes, renewRunLease: yes,
    releaseRunLease: yes });
  const e = { records, owner: "t", ports: {},
    settings: { retryMinutes: [30, 60, 240], leaseSeconds: 60 },
    host: { ports: { store } } } as unknown as JobEnv;
  await records.put(kind, `${C}/o1`, { step: "brief", since:
    new Date(START).toISOString() });
  const seen: { hour: number; open: string[] }[] = [];
  let asks = 0;
  for (let m = 0; m <= hours * 60; m += 10) {
    const now = new Date(START + m * 60_000).toISOString();
    await runSlot(e, { id: kind, every: "order" } as never, C, "o1:brief",
      `${kind}:o1`, now, "Asia/Dubai", async () => {
        asks += 1;
        if (m < back * 60) {
          throw Object.assign(new Error("no answer"), { noAnswer: true });
        }
        await records.put(kind, `${C}/o1`, { step: "brief", done: true });
        return { ok: true };
      });
    await orderNet(e, C, now);
    const l = await store.list(C, "alarm");
    const rows = l.ok ? l.records.map((r) => r.record) : [];
    seen.push({ hour: m / 60, open: rows.filter((r) => !r.closedAt)
      .map((r) => r.figures) });
  }
  const all = await store.list(C, "alarm");
  return { seen, asks, rows: all.ok ? all.records.length : -1 };
}

describe.each(["logo-order", "website-order"])("a silent seat of a %s",
  (kind) => {
    it("is told to the team once, and stays told for thirty days",
      async () => {
        const w = await walk(kind, Infinity, 30 * 24);
        expect(w.rows).toBe(1);
        const first = w.seen.find((s) => s.open.length);
        // asked at once, after ten minutes, after an hour: then the row
        expect(first!.hour).toBeLessThanOrEqual(2);
        const after = w.seen.filter((s) => s.hour > first!.hour);
        expect(after.length).toBeGreaterThan(4000);
        expect(after.filter((s) => s.open.length !== 1)).toEqual([]);
        expect(first!.open[0]).toContain("has not answered since "
          + "2026-01-05 00:00 UTC. It is asked again by itself");
        expect(w.asks).toBeGreaterThan(100);
      });

    it("goes on by itself when the agent is back, and the row closes",
      async () => {
        const w = await walk(kind, 120, 140);
        expect(w.rows).toBe(1);
        expect(w.seen.at(-1)!.open).toEqual([]);
      });

    it("two silences are no matter for the team", async () => {
      const w = await walk(kind, 0.5, 48);
      expect(w.rows).toBe(0);
    });
  });

it("a silence another error wraps is a silence, a failure is none", () => {
  const inner = Object.assign(new Error("none"), { noAnswer: true });
  expect(unanswered(new Error("the step", { cause: inner }))).toBe(true);
  expect(unanswered(inner)).toBe(true);
  expect(unanswered(new Error("the step"))).toBe(false);
});
