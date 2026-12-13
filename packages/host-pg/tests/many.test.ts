// Reading several collections in one statement gives what a list of
// each gives; a write that tries once and is refused is still refused
// for the reason it always was.
import { describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import { freshHost } from "./kit";

const C = "demo-bakery";

describe("many collections at once", () => {
  it("answers each collection as a list would, in key order", async () => {
    const { host } = await freshHost();
    const s = host.ports.store;
    const budget = { ...marketingFixture("period-budget"), client: C };
    expect((await s.create(C, "period-budget", budget)).ok).toBe(true);
    const a = await s.list(C, "period-budget");
    const m = await s.many!(C, ["period-budget", "document"]);
    expect(m.ok).toBe(true);
    if (!m.ok || !a.ok) return;
    expect(a.records.length).toBe(1);
    expect(m.byCollection["period-budget"]!.map((x) => x.record))
      .toEqual(a.records.map((x) => x.record));
    expect(m.byCollection["period-budget"]![0]!.version).toBe(1);
    expect(m.byCollection["document"]).toEqual([]);
    expect((await s.many!(C, ["no-such" as never])).ok).toBe(false);
  });
  it("keeps the reasons of a refused write", async () => {
    const { host } = await freshHost();
    const s = host.ports.store;
    const budget = { ...marketingFixture("period-budget"), client: C };
    const first = await s.create(C, "period-budget", budget);
    expect(first.ok && first.version).toBe(1);
    const again = await s.create(C, "period-budget", budget);
    expect(again.ok === false && again.code).toBe("exists");
    const stale = await s.replace(C, "period-budget", budget, 5);
    expect(stale.ok === false && stale.code).toBe("version-mismatch");
    const next = await s.replace(C, "period-budget", budget, 1);
    expect(next.ok && next.version).toBe(2);
    const missing = await s.replace("demo-florist", "period-budget",
      { ...budget, client: "demo-florist" }, 1);
    expect(missing.ok === false && missing.code).toBe("not-found");
  });
});
