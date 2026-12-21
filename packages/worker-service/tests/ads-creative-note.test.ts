import { describe, expect, it } from "vitest";
import { creativeNotes, rates, type AdRow } from "../src/ads-creative-note";

const row = (o: Partial<AdRow> = {}): AdRow => ({ id: "A", spendAed: 600,
  results: 0, impressions: 10000, clicks: 40, plays3: 3000, plays15: 600,
  targetCostAed: 100, days: 8, credit: false, setMeetsTarget: false, ...o });

describe("creative reading", () => {
  it("reads the rates in order", () => {
    const r = rates(row({ results: 3 }));
    expect(r.costPerResult).toBe(200);
    expect(r.costPerClick).toBe(15);
    expect(r.hookRate).toBe(0.3);
    expect(r.holdRate).toBe(0.2);
  });
  it("an unreadable rate is null, never zero", () => {
    expect(rates(row({ plays3: undefined })).hookRate).toBeNull();
  });
  it("names a pause candidate only when every condition holds", () => {
    const rows = [row({ id: "A", plays3: 1000, plays15: 100 }),
      row({ id: "B", results: 4 }), row({ id: "C", results: 5 })];
    const n = creativeNotes(rows);
    expect(n.filter((x) => x.startsWith("A:"))[0]).toMatch(/Pause it only/);
    expect(n.some((x) => x.startsWith("B:"))).toBe(false);
  });
  it("no credit is needed to hold the ad", () => {
    const rows = [row({ id: "A", plays3: 1000, plays15: 100, credit: true }),
      row({ id: "B", results: 4 })];
    expect(creativeNotes(rows).some((x) => /candidate/.test(x))).toBe(false);
  });
  it("is not a fair shot before three times target and seven days", () => {
    expect(creativeNotes([row({ spendAed: 250 })])[0]).toMatch(/fair shot/);
    expect(creativeNotes([row({ days: 5 })])[0]).toMatch(/fair shot/);
  });
  it("says the rule waits when no target is set", () => {
    expect(creativeNotes([row({
      targetCostAed: undefined })])[0]).toMatch(/rule waits/);
  });
  it("frequency above two on new people says more ads, not money", () => {
    const n = creativeNotes([row({ frequencyNew: 2.6, spendAed: 50,
      days: 2 })]);
    expect(n.join(" ")).toMatch(/add ads, not money/);
  });
});
