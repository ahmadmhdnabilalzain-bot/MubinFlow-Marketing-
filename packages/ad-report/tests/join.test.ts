import { describe, expect, it } from "vitest";
import { joinRevenue, type DailySpend } from "../src";

const s = (network: DailySpend["network"], campaignId: string,
  spend: number, date = "2026-12-01", currency = "AED"): DailySpend => ({
  date, network, campaignId, campaignName: null, spend, currency,
  impressions: null, clicks: null, conversions: null,
  conversionValue: null });

const spend = [s("meta", "m1", 100), s("meta", "m1", 50, "2026-12-02"),
  s("google", "g1", 200), s("tiktok", "t1", 0)];

describe("joinRevenue", () => {
  it("sums spend by campaign and ties a sale by its campaign", () => {
    const j = joinRevenue(spend, [{ id: "d1", amount: 600,
      currency: "AED", closedOn: "2026-12-05", network: "meta",
      campaignId: "m1" }]);
    const m = j.lines.find((l) => l.campaignId === "m1")!;
    expect(m).toMatchObject({ spend: 150, revenue: 600, deals: 1,
      returnOnSpend: 4 });
  });
  it("ties a sale by its click id first", () => {
    const j = joinRevenue(spend, [{ id: "d2", amount: 300,
      currency: "AED", closedOn: "2026-12-05", clickId: "gclid-1",
      network: "meta", campaignId: "m1" }],
    [{ clickId: "gclid-1", network: "google", campaignId: "g1" }]);
    expect(j.lines.find((l) => l.campaignId === "g1")!.revenue)
      .toBe(300);
    expect(j.lines.find((l) => l.campaignId === "m1")!.revenue).toBe(0);
  });
  it("lists a sale with no match, never drops it", () => {
    const j = joinRevenue(spend, [
      { id: "d3", amount: 10, currency: "AED", closedOn: "2026-12-05" },
      { id: "d4", amount: 10, currency: "AED", closedOn: "2026-12-05",
        network: "snapchat", campaignId: "zz" }]);
    expect(j.unmatched.map((u) => u.revenue.id)).toEqual(["d3", "d4"]);
  });
  it("keeps a sale in another currency apart", () => {
    const j = joinRevenue(spend, [{ id: "d5", amount: 90,
      currency: "USD", closedOn: "2026-12-05", network: "google",
      campaignId: "g1" }]);
    expect(j.mismatched[0]?.why).toContain("USD");
    expect(j.lines.find((l) => l.campaignId === "g1")!.revenue).toBe(0);
  });
  it("gives no return where nothing was spent", () => {
    const j = joinRevenue(spend, [{ id: "d6", amount: 90,
      currency: "AED", closedOn: "2026-12-05", network: "tiktok",
      campaignId: "t1" }]);
    expect(j.lines.find((l) => l.campaignId === "t1")!.returnOnSpend)
      .toBeNull();
  });
});

describe("follow-ups 3a: items 3 and 4", () => {
  const two = [s("meta", "m9", 100), s("meta", "m9", 40, "2026-12-02",
    "USD")];
  const sale = (id: string, currency = "AED") => ({ id, amount: 500,
    currency, closedOn: "2026-12-05", network: "meta" as const,
    campaignId: "m9" });
  it("spend in two currencies keeps both, never added", () => {
    const j = joinRevenue(two, []);
    const m = j.lines.filter((l) => l.campaignId === "m9");
    expect(m.map((l) => [l.currency, l.spend]).sort())
      .toEqual([["AED", 100], ["USD", 40]]);
  });
  it("each sale joins the line of its own currency", () => {
    const j = joinRevenue(two, [sale("a"), sale("b", "USD")]);
    const m = j.lines.filter((l) => l.campaignId === "m9");
    expect(m.map((l) => [l.currency, l.revenue, l.deals]).sort())
      .toEqual([["AED", 500, 1], ["USD", 500, 1]]);
  });
  it("a sale in a third currency is held, naming both spends", () => {
    const j = joinRevenue(two, [sale("c", "EUR")]);
    expect(j.mismatched[0]!.why).toBe("sale in EUR, spend in AED, USD");
  });
  it("a repeated sale id counts once", () => {
    const j = joinRevenue(two, [sale("a"), sale("a"), sale("a")]);
    expect(j.lines.find((l) => l.currency === "AED")).toMatchObject(
      { revenue: 500, deals: 1 });
    expect(j.duplicates).toHaveLength(2);
  });
});
