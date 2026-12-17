import { describe, expect, it } from "vitest";
import { MarketingPieceSettlement } from "@payroll/contract";
import type { MarketingCostEntry } from "@payroll/contract";
import { marketingSettle } from "../../src/marketing/attempts";
import { RATE } from "./e6-kit";

const entry = (piece: string, cost: number, aed: string) =>
  ({ id: "e", client: "c1", period: "2026-12-01-31d", piece, provider: "x",
    source: { type: "other" }, cost, rate: RATE, costAed: aed,
    recordedAt: "2026-12-06T09:00:00Z" }) as MarketingCostEntry;

describe("marketingSettle", () => {
  it("gives actual cost, margin and whether it passed its estimate", () => {
    const r = marketingSettle({ piece: "p1", price: "20.00",
      estimate: 1_000_000,
      entries: [entry("p1", 600_000, "2.20"),
        entry("p1", 500_000, "1.84")] });
    expect(r).toMatchObject({ ok: true, actualMicros: 1_100_000,
      passedEstimate: true,
      settlement: { piece: "p1", price: "20.00", actualCost: "4.04",
        margin: "15.96" } });
    if (r.ok) {
      const parsed = MarketingPieceSettlement.safeParse({ client: "client-1",
        period: "2026-12-01-31d", settledAt: "2026-12-06T09:00:00Z",
        ...r.settlement, piece: crypto.randomUUID() });
      expect(parsed.error?.issues).toBeUndefined();
    }
  });
  it("shows a negative margin and a cost within estimate", () => {
    const r = marketingSettle({ piece: "p1", price: "1.00",
      estimate: 2_000_000, entries: [entry("p1", 600_000, "2.20")] });
    expect(r).toMatchObject({ settlement: { margin: "-1.20" },
      passedEstimate: false });
  });
  it("refuses an entry of another piece or a bad price", () => {
    const c = (o: object) => {
      const r = marketingSettle({ piece: "p1", price: "1.00",
        estimate: 1, entries: [], ...o });
      return r.ok ? "ok" : r.code;
    };
    expect(c({ entries: [entry("p2", 1, "0.01")] })).toBe("foreign-entry");
    expect(c({ price: "1" })).toBe("bad-price");
    expect(c({})).toBe("ok");
  });
});
