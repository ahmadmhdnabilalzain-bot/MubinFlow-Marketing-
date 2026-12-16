import { describe, expect, it } from "vitest";
import {
  marketingOrderMargins, type MarketingOrderCost,
} from "../../src/marketing/agency-margin";

// LEDGER 4lt: the margin is shown per order: price, each cost by kind,
// total, margin and per cent; a cost with no order is unassigned.
const sales = [{ order: "acme-site", client: "acme", price: "1000.00" },
  { order: "bolt-2026-12", client: "bolt", price: "500.00" }];
const costs: MarketingOrderCost[] = [
  { order: "acme-site", kind: "models", costAed: "10.00" },
  { order: "acme-site", kind: "pictures", costAed: "40.50" },
  { order: "acme-site", kind: "voice", costAed: "9.50" },
  { order: "bolt-2026-12", kind: "video", costAed: "100.00" },
  { kind: "hosting", costAed: "7.00" },
  { order: "gone-order", kind: "other", costAed: "3.00" },
];
const ok = (r: ReturnType<typeof marketingOrderMargins>) => {
  if (!r.ok) throw new Error(r.message);
  return r;
};

describe("margin by order", () => {
  it("shows price, each cost by kind, total, margin and per cent", () => {
    const a = ok(marketingOrderMargins({ sales, costs }))
      .orders.find((o) => o.order === "acme-site")!;
    expect(a).toMatchObject({ price: "1000.00", cost: "60.00",
      margin: "940.00", marginPercent: 94 });
    expect(a.byKind).toEqual({ models: "10.00", pictures: "40.50",
      video: "0.00", voice: "9.50", hosting: "0.00", other: "0.00" });
  });
  it("keeps one order's cost out of another's margin", () => {
    const b = ok(marketingOrderMargins({ sales, costs }))
      .orders.find((o) => o.order === "bolt-2026-12")!;
    expect(b).toMatchObject({ cost: "100.00", margin: "400.00",
      marginPercent: 80 });
  });
  it("lists a cost with no order, or for an unsold order, as "
    + "unassigned", () => {
    const u = ok(marketingOrderMargins({ sales, costs })).unassigned;
    expect(u).toMatchObject({ hosting: "7.00", other: "3.00",
      total: "10.00" });
  });
  it("shows a loss as a negative margin", () => {
    const r = ok(marketingOrderMargins({ sales: [sales[1]!],
      costs: [{ order: "bolt-2026-12", kind: "models",
        costAed: "600.00" }] }));
    expect(r.orders[0]).toMatchObject({ margin: "-100.00",
      marginPercent: -20 });
  });
  it("refuses a bad price, a bad cost and a sale made twice", () => {
    const code = (i: Parameters<typeof marketingOrderMargins>[0]) => {
      const r = marketingOrderMargins(i);
      return r.ok ? "ok" : r.code;
    };
    expect(code({ sales: [{ ...sales[0]!, price: "x" }], costs: [] }))
      .toBe("bad-price");
    expect(code({ sales, costs: [{ kind: "other", costAed: "?" }] }))
      .toBe("bad-cost");
    expect(code({ sales: [sales[0]!, sales[0]!], costs: [] }))
      .toBe("duplicate-sale");
  });
});
