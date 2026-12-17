import { describe, expect, it } from "vitest";
import { MARKETING_COST_PARTS } from "@payroll/contract";
import {
  marketingCostFault, marketingPartsTotal,
} from "../../src/marketing/cost-parts";
import { marketingExpectation } from "../../src/marketing/expectation";
import { CAPS, MIX, OWNER, RATE, TABLE, TODAY } from "./e6-kit";

const image = TABLE.rows[1]!;
const without = (part: string) => ({ ...image,
  parts: image.parts.filter((p) => p.part !== part) });
const sized = (row: typeof image, today = TODAY) =>
  marketingExpectation({ budget: "1000.00", ownerPriceFils: OWNER,
    choice: { mode: "ticked", kinds: ["image"] }, mix: MIX, today,
    costTable: { ...TABLE, rows: [row] }, capabilities: CAPS });

describe("the parts of a cost", () => {
  it("sums its parts and finds nothing wrong with a full row", () => {
    expect(marketingPartsTotal(image)).toBe(40000);
    expect(marketingCostFault(image, TODAY)).toBeNull();
  });
  it("refuses to size when a part is absent, naming it", () => {
    const r = sized(without("agents"));
    expect(r).toMatchObject({ ok: false, code: "cost-missing" });
    expect(r.ok ? "" : r.message).toMatch(/image.*agents/);
  });
  it("refuses a part nobody has entered, naming it", () => {
    const row = { ...image, parts: image.parts.map((p) =>
      p.part === "review" ? { ...p, micros: null } : p) };
    const r = sized(row);
    expect(r).toMatchObject({ ok: false, code: "cost-missing" });
    expect(r.ok ? "" : r.message).toMatch(/review/);
  });
  it("refuses a stale part, naming it, and takes it on its day", () => {
    const row = { ...image, parts: image.parts.map((p) =>
      p.part === "finishing" ? { ...p, asOf: "2026-06-01" } : p) };
    const r = sized(row);
    expect(r).toMatchObject({ ok: false, code: "cost-stale" });
    expect(r.ok ? "" : r.message).toMatch(/finishing/);
    expect(sized(row, "2026-07-01").ok).toBe(true);
  });
  it("never prices a real client from a demonstration figure", () => {
    const row = { ...image, parts: image.parts.map((p) =>
      p.part === "agents" ? { ...p, basis: "demonstration" as const }
        : p) };
    const r = sized(row);
    expect(r).toMatchObject({ ok: false, code: "cost-unset" });
    expect(r.ok ? "" : r.message).toBe("the cost of agents for image is "
      + "not yet set by the operator or measured");
    expect(marketingCostFault(row, TODAY, true)).toBeNull();
  });
  it("does not look at a kind that is not in play", () => {
    const r = marketingExpectation({ budget: "1000.00",
      ownerPriceFils: OWNER, choice: { mode: "ticked", kinds: ["short-video"] },
      mix: MIX, today: TODAY, capabilities: CAPS,
      costTable: { ...TABLE, rows: [TABLE.rows[0]!, without("sound")] } });
    expect(r.ok).toBe(true);
  });
});

describe("the cost of a piece (a cost, never a price: 4ml)", () => {
  it("is its whole cost at the rate, with no multiplier", async () => {
    const { marketingPieceCostFils } = await import(
      "../../src/marketing/cost-parts");
    const { marketingRateScaled } = await import(
      "../../src/marketing/plan-size");
    const rate = marketingRateScaled(RATE)!;
    // 40,000 micros x 3.6725 = AED 0.15
    expect(marketingPieceCostFils(image, undefined, rate)).toBe(15);
    // a film is its cost for each second
    expect(marketingPieceCostFils(TABLE.rows[0]!, 10, rate))
      .toBe(Math.round(120000 * 10 * 3.6725 / 10000));
  });
});

describe("no revision in a cost (4gg)", () => {
  it("has no revision part, and a row carries none", () => {
    expect(MARKETING_COST_PARTS.join(" ")).not.toMatch(/revis/i);
    for (const row of TABLE.rows) {
      expect(row.parts.map((p) => p.part).join(" "))
        .not.toMatch(/revis/i);
    }
  });
});
