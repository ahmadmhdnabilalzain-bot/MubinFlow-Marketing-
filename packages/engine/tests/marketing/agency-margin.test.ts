import { describe, expect, it } from "vitest";
import type { MarketingCostEntry } from "@payroll/contract";
import { marketingMargins } from "../../src/marketing";

const cost = (over: object): MarketingCostEntry => ({ id: "c1",
  client: "acme", period: "2026-12-01-31d", piece: "p1", provider: "x",
  source: { type: "other" }, cost: 1_000_000,
  rate: { aedPerUsd: "3.6725", date: "2026-12-01", source: "t" },
  costAed: "3.67", recordedAt: "2026-12-02T10:00:00Z", ...over }) as
  MarketingCostEntry;

describe("margins", () => {
  const sales = [{ piece: "p1", client: "acme", price: "100.00" },
    { piece: "p2", client: "acme", price: "50.00" },
    { piece: "p3", client: "beta", price: "200.00" }];
  it("works out margin per piece, per client and for the agency", () => {
    const r = marketingMargins({ sales, costs: [
      cost({ costAed: "40.00" }), cost({ id: "c2", costAed: "10.50" }),
      cost({ id: "c3", piece: "p2", costAed: "60.00" }),
      cost({ id: "c4", piece: "p3", client: "beta", costAed: "50.00" }),
    ] });
    if (!r.ok) throw new Error(r.message);
    const p = Object.fromEntries(r.pieces.map((x) => [x.id, x]));
    expect(p["p1"]).toEqual({ id: "p1", revenue: "100.00", cost: "50.50",
      margin: "49.50", marginPercent: 49.5 });
    expect(p["p2"]!.margin).toBe("-10.00");
    expect(p["p2"]!.marginPercent).toBe(-20);
    const c = Object.fromEntries(r.clients.map((x) => [x.id, x]));
    expect(c["acme"]!.margin).toBe("39.50");
    expect(c["acme"]!.marginPercent).toBe(26.3);
    expect(r.agency).toMatchObject({ revenue: "350.00", cost: "160.50",
      margin: "189.50", marginPercent: 54.1 });
  });
  it("shows cost of an unpriced piece apart, not inside a margin", () => {
    const r = marketingMargins({ sales, costs: [
      cost({ piece: "p9", costAed: "7.00" })] });
    if (!r.ok) throw new Error(r.message);
    expect(r.unpricedCost).toEqual([{ client: "acme", cost: "7.00" }]);
    expect(r.pieces.find((x) => x.id === "p1")!.cost).toBe("0.00");
    expect(r.clients.find((x) => x.id === "acme")!.cost).toBe("7.00");
  });
  it("has no percent over no revenue", () => {
    const r = marketingMargins({ sales: [], costs: [
      cost({ piece: undefined, costAed: "5.00" })] });
    expect(r.ok && r.agency.marginPercent).toBeNull();
  });
  it("refuses a cost of another client, a bad price, a double sale", () => {
    const code = (s: typeof sales, c: MarketingCostEntry[]) => {
      const r = marketingMargins({ sales: s, costs: c });
      return r.ok ? "ok" : r.code;
    };
    expect(code(sales, [cost({ client: "beta" })])).toBe("foreign-entry");
    expect(code([{ piece: "p1", client: "a", price: "ten" }], []))
      .toBe("bad-price");
    expect(code([...sales, sales[0]!], [])).toBe("duplicate-sale");
    expect(code(sales, [cost({ costAed: "x" })])).toBe("bad-cost");
  });
});
