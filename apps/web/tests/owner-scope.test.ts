import { describe, expect, it } from "vitest";
import { datasetFor } from "../src/owner/build";
import { filtersOf, queryOf, scoped } from "../src/owner/scope";
import { seeded } from "./owner-fixture";

describe("a report's range and filters", () => {
  it("reads the address and leaves out anything odd", () => {
    expect(filtersOf({ from: "2026-12-01", to: "yesterday",
      client: "c-bakery", agent: "x y", state: ["paid", "x"] }))
      .toEqual({ from: "2026-12-01", client: "c-bakery", state: "paid" });
    expect(queryOf({ from: "2026-12-01", client: "c-bakery" }))
      .toBe("from=2026-12-01&client=c-bakery");
  });
  it("cuts runs, costs and orders by day, client and agent", () => {
    const x = scoped(seeded(), { from: "2026-12-12", to: "2026-12-31" });
    expect(x.runs.map((r) => r.id)).toEqual(["r3"]);
    expect(x.costs).toHaveLength(1);
    expect(scoped(seeded(), { client: "c-clinic" }).orders)
      .toHaveLength(2);
    expect(scoped(seeded(), { agent: "copywriter" }).runs)
      .toHaveLength(2);
    expect(scoped(seeded(), { state: "paid" }).orders).toHaveLength(1);
  });
  it("changes what a view shows", () => {
    const all = datasetFor(seeded(), "costs")!;
    const some = datasetFor(seeded(), "costs", { agent: "copywriter" })!;
    expect(all.kpis[0]!.value).toBe(470000);
    expect(some.kpis[0]!.value).toBe(420000);
  });
});
