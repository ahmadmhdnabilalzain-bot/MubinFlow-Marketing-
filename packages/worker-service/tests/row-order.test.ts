// A talk's row is the order's whose job the talk was asked from.
import { describe, expect, it } from "vitest";
import type { MarketingAlarm } from "@payroll/contract";
import { rowsOfOrder } from "../src/row-order";
import type { JobEnv } from "../src/jobs";

const found = (record: unknown) => async () => ({ ok: true, record });
const env = (kept: Record<string, unknown>) => ({ host: { ports: { store: {
  list: async () => ({ ok: true, records: [
    { record: { number: "C-0007-J001", order: "o-1" } }] }),
  get: async (_: string, kind: string, key: string) =>
    kept[`${kind}/${key}`] ? found(kept[`${kind}/${key}`])()
      : { ok: false, code: "not-found" },
} } } }) as unknown as JobEnv;

const row = (of: Partial<MarketingAlarm>) =>
  ({ subject: "talk t-1", ...of }) as MarketingAlarm;

describe("an order's own rows", () => {
  const kept = { "consult/t-1": { askerTask: "task-1" },
    "task/task-1": { jobNumber: "C-0007-J001" },
    "consult/t-2": { askerTask: "task-2" },
    "task/task-2": { jobNumber: "C-0007-J009" } };

  it("reads what a row carries, never its subject", async () => {
    const mine = await rowsOfOrder(env({}), "a", "o-1");
    for (const order of ["o-1", "INT-social-o-1", "C-0007-J001"]) {
      expect(await mine(row({ order }))).toBe(true);
    }
    expect(await mine(row({ order: "o-2", subject: "run o-1 x" })))
      .toBe(false);
    expect(await mine(row({ subject: "run o-1 x" }))).toBe(false);
  });

  it("has a talk asked from its job, and no other", async () => {
    const mine = await rowsOfOrder(env(kept), "a", "o-1");
    expect(await mine(row({ ofTalk: "t-1" }))).toBe(true);
    expect(await mine(row({ ofTalk: "t-2" }))).toBe(false);
    expect(await mine(row({ ofTalk: "gone" }))).toBe(false);
    expect(await mine(row({}))).toBe(false);
  });
});
