import { describe, expect, it } from "vitest";
import { marketingKpiTree } from "../../src/marketing/kpi-tree";

// Worked by hand. Revenue 100,000 at 500 a sale: 200 sales.
// 1 lead in 4 closes: 800 leads. 1 click in 10 gives a lead: 8,000
// clicks. CTR 2 percent: 400,000 impressions. CPC 3: spend 24,000.
// CPM 60 gives 400,000 / 1000 x 60 = 24,000, the same. ROAS =
// 100,000 / 24,000 = 4.1667. Break-even ROAS at margin 0.3 is 3.33.
const good = { revenue: 100000, valuePerSale: 500, closeRate: 0.25,
  clickToResult: 0.1, ctr: 0.02, cpc: 3, cpm: 60, sales: 200,
  results: 800, clicks: 8000, impressions: 400000, spend: 24000,
  roas: 4.1667, margin: 0.3 };

describe("KPI tree", () => {
  it("adds up when the targets are consistent", () => {
    const r = marketingKpiTree(good);
    if (!r.ok) throw new Error(r.message);
    expect(r.adds).toBe(true);
    expect(r.failing).toEqual([]);
    expect(r.nodes.map((n) => n.key)).toEqual(["revenue", "sales",
      "results", "clicks", "impressions", "spend", "roas"]);
    expect(r.nodes.find((n) => n.key === "spend")?.value)
      .toBeCloseTo(24000, 6);
    expect(r.belowBreakEven).toBe(false);
  });
  it("names the stated figure that does not follow", () => {
    const r = marketingKpiTree({ ...good, clicks: 5000 });
    if (!r.ok) throw new Error("refused");
    expect(r.adds).toBe(false);
    expect(r.failing[0]).toContain("clicks: the targets say 5000");
  });
  it("flags a cost per click and cost per 1,000 that disagree", () => {
    const r = marketingKpiTree({ ...good, cpm: 90, spend: undefined,
      roas: undefined });
    if (!r.ok) throw new Error("refused");
    expect(r.failing.some((f) => f.includes("one of the two"))).toBe(true);
  });
  it("stops where a rate is missing and says where", () => {
    const r = marketingKpiTree({ revenue: 100000, valuePerSale: 500,
      closeRate: 0.25 });
    if (!r.ok) throw new Error("refused");
    expect(r.stoppedAt).toContain("clickToResult");
    expect(r.nodes).toHaveLength(3);
  });
  it("flags a stated count it cannot check", () => {
    const r = marketingKpiTree({ revenue: 100000, valuePerSale: 500,
      clicks: 8000 });
    if (!r.ok) throw new Error("refused");
    expect(r.adds).toBe(true);
    expect(r.stoppedAt).toContain("closeRate");
  });
  it("marks targets below break-even", () => {
    const r = marketingKpiTree({ ...good, margin: 0.2, roas: undefined });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.belowBreakEven).toBe(true);
  });
  it("refuses figures that cannot be", () => {
    for (const bad of [{ revenue: 0, valuePerSale: 5 }, { revenue: 5 },
      { ...good, closeRate: 1.5 }, { ...good, extra: 1 }, null, "x"]) {
      expect(marketingKpiTree(bad).ok).toBe(false);
    }
    const evil = { get revenue(): number { throw new Error("no"); } };
    expect(marketingKpiTree(evil).ok).toBe(false);
  });
});
