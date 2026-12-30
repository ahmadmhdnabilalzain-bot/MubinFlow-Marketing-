// A talk that goes up past a silent manager (LEDGER 5dp): the account
// manager's one row stays one, and the operations manager is told once
// each hand-up, noted on that row, over restarts.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { holdRun } from "../src/order-held";
import type { OrderRecord } from "../src/order-kind";
import type { HeldRow, JobResult } from "../src/types";

const store = marketingMemoryStore();
/** A process of its own each call: only the stores are kept. */
const run = async (rec: Pick<OrderRecord, "held">, handUp: number,
  day: number) => {
  const at = `2026-12-${day}T08:00:00Z`;
  const row: HeldRow = { order: "WL-15", matter: "talk-1",
    to: "account-manager",
    why: "The talk is held.", at, ...(handUp ? { handUp } : {}) };
  const r: Extract<JobResult, { code: "held" }> =
    { ok: false, code: "held", message: row.why, held: [row] };
  await holdRun({ host: { ports: { store } } } as never, "cafe", "w1",
    rec, r, at);
};
const alarms = async () => {
  const l = await store.list("cafe", "alarm", () => true);
  return l.ok ? l.records.map((x) => x.record) : [];
};

describe("who is told of a matter gone up", () => {
  it("one row; operations told once a hand-up, over restarts", async () => {
    const rec: Pick<OrderRecord, "held"> = {};
    await run(rec, 0, 21);
    expect((await alarms())[0]!.toldUp).toBeUndefined();
    let kept = structuredClone(rec);
    for (const [handUp, day] of [[1, 22], [1, 23], [2, 24], [2, 25],
      [3, 26]] as const) {
      kept = structuredClone(kept);
      await run(kept, handUp, day);
    }
    const all = await alarms();
    expect(all).toHaveLength(1);
    expect(all[0]!.owner).toBe("account-manager");
    expect(all[0]!.toldUp!.map((x) => [x.to, x.handUp, x.at.slice(8, 10)]))
      .toEqual([["operations-manager", 1, "22"],
        ["operations-manager", 2, "24"], ["operations-manager", 3, "26"]]);
  });
});
