// A held row whose words changed is news (LEDGER 5ef): a new alarm, once.
import { expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { holdRun } from "../src/order-held";
import type { OrderRecord } from "../src/order-kind";
import type { HeldRow } from "../src/types";

it("tells a changed row once more, and only once", async () => {
  const store = marketingMemoryStore();
  const rec: Pick<OrderRecord, "held"> = {};
  const run = async (row: HeldRow) => {
    await holdRun({ host: { ports: { store } } } as never, "cafe", "w1",
      rec, { ok: false, code: "held", message: row.why, held: [row] }, row.at);
  };
  const first: HeldRow = { order: "WL-15", matter: "shot-a",
    to: "account-manager",
    why: "The take is owed.", at: "2026-12-21T08:00:00Z" };
  const next: HeldRow = { ...first, why: "The take was lost.",
    at: "2026-12-22T08:00:00Z",
    history: [{ why: first.why, at: first.at }] };
  for (const row of [first, first, next, next]) await run(row);
  const all = await store.list("cafe", "alarm", () => true);
  // the same row, brought up to the new words
  expect(all.ok && all.records.map((x) => x.record.figures))
    .toEqual([expect.stringContaining("The take was lost.")]);
  expect(rec.held).toHaveLength(1);
});
