// A talk takes the packs of the order it is about, never of all; where
// they cannot be built, one stored row at once.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { servicesOrRow } from "../src/services-held";

const C = "demo-bakery";
const AT = "2026-12-07T09:00:00.000Z";

function world(orders: { service: string; period: string }[]) {
  const store = marketingMemoryStore();
  const reads = { ...store,
    list: async (_c: string, kind: string, f?: (r: unknown) => boolean) =>
      kind === "signup-order" ? { ok: true as const, records: orders
        .map((o) => ({ record: { state: "paid", service: o.service,
          period: { start: o.period, end: o.period, days: 1 } },
        version: 1 })).filter((r) => !f || f(r.record)) }
        : store.list(C, kind as never, f as never),
    get: store.get.bind(store), create: store.create.bind(store),
    replace: store.replace.bind(store) };
  const of = servicesOrRow(reads as never, () => AT);
  const task = { id: "t1", client: C, artifact: "copy-deliverable",
    step: "submit", period: "2026-12-20-1d" };
  const rows = async () => {
    const l = await store.list(C, "alarm", () => true);
    return l.ok ? l.records.map((r) => r.record.subject) : [];
  };
  return { run: () => of(task as never), rows };
}

describe("the packs of a paid order's work", () => {
  it("are that order's, not every order's", async () => {
    const w = world([{ service: "website", period: "2027-02-01" },
      { service: "organic-social", period: "2026-12-20" }]);
    expect(await w.run()).toEqual(["organic-social"]);
  });
  it("that cannot be built is one row at once", async () => {
    const w = world([{ service: "website", period: "2027-02-01" }]);
    await expect(w.run()).rejects.toThrow(/no scope stored/);
    await expect(w.run()).rejects.toThrow(/no scope stored/);
    expect(await w.rows()).toEqual(["services t1"]);
  });
});
