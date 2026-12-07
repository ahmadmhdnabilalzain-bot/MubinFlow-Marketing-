import { describe, expect, it } from "vitest";
import {
  marketingCostFault, marketingPartsTotal, marketingRowCost,
} from "../../src/marketing/cost-parts";
import { marketingExpectation } from "../../src/marketing/expectation";
import { CAPS, MIX, RATE, TABLE, TODAY } from "./e6-kit";

const image = TABLE.rows[1]!;
const without = (part: string) => ({ ...image,
  parts: image.parts.filter((p) => p.part !== part) });
const sized = (row: typeof image, today = TODAY) =>
  marketingExpectation({ budget: "1000.00", multiplier: 3, rate: RATE,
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
    const r = marketingExpectation({ budget: "1000.00", multiplier: 3,
      rate: RATE, choice: { mode: "ticked", kinds: ["short-video"] },
      mix: MIX, today: TODAY, capabilities: CAPS,
      costTable: { ...TABLE, rows: [TABLE.rows[0]!, without("sound")] } });
    expect(r.ok).toBe(true);
  });
});

describe("the price of a piece", () => {
  it("is its whole cost times the multiplier, at the rate", async () => {
    const { marketingPiecePriceFils } = await import(
      "../../src/marketing/cost-parts");
    const { marketingRateScaled } = await import(
      "../../src/marketing/plan-size");
    const rate = marketingRateScaled(RATE)!;
    // 40,000 micros x 5 x 3.6725 = AED 0.73, up to the next dirham
    expect(marketingPiecePriceFils(image, undefined, 5, rate)).toBe(100);
    // a film is its cost for each second, up to the next dirham
    expect(marketingPiecePriceFils(TABLE.rows[0]!, 10, 5, rate))
      .toBe(Math.ceil(120000 * 10 * 5 * 3.6725 / 10000 / 100) * 100);
    // a part that does not grow with the length is counted once
    const fixed = { ...TABLE.rows[0]!, parts: TABLE.rows[0]!.parts.map(
      (p, n) => n === 0 ? { ...p, fixedMicros: 1_000_000 } : p) };
    expect(marketingRowCost(fixed, 10)).toBe(120000 * 10 + 1_000_000);
  });
});
