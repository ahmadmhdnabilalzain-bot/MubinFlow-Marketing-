import { describe, expect, it } from "vitest";
import { buildPlan, planWhy, type Plan }
  from "../src";

const ad = { headlines: ["Fast Visas", "Dubai Experts", "Book Today"],
  descriptions: ["Visa help for UAE residents.", "Clear fees, no "
    + "surprises."], finalUrl: "https://example.test/visa" };
const plan = (over: Partial<Plan> = {}): Plan => ({ customer: "1234567890",
  currency: "AED", campaign: { name: "Visa search", dailyBudget: 120,
    bidding: "MAXIMIZE_CONVERSIONS", locations: ["2784"],
    languages: ["1000", "1019"] },
  adGroups: [{ name: "Visa", keywords: [{ text: "visa agent dubai",
    match: "PHRASE" }], ads: [ad] }],
  negatives: [{ text: "free", match: "PHRASE" }],
  sitelinks: [{ text: "Prices", finalUrl: "https://example.test/p" }],
  callouts: ["Fixed fees"], ...over });

describe("dry run", () => {
  it("lists every change in order, paused, applied false", () => {
    const d = buildPlan(plan());
    expect(d.applied).toBe(false);
    expect(d.ready).toBe(true);
    expect(d.changes.map((c) => c.kind)).toEqual(["budget", "campaign",
      "location", "language", "language", "ad-group", "keyword", "ad",
      "negative", "sitelink", "callout"]);
    const camp: any = d.changes[1]!.operation;
    expect(camp.campaignOperation.create.status).toBe("PAUSED");
    const b: any = d.changes[0]!.operation;
    expect(b.campaignBudgetOperation.create.amountMicros)
      .toBe("120000000");
    expect(d.changes.map((c) => c.step)).toEqual(
      d.changes.map((_, i) => i + 1));
  });
  it("refuses a plan aimed outside the UAE, writing nothing", () => {
    for (const locations of [["2840"], ["2784", "2826"]]) {
      const d = buildPlan(plan({ campaign: { ...plan().campaign,
        locations } }));
      expect(d.ready).toBe(false);
      expect(d.changes).toEqual([]);
      expect(d.problems.join(" ")).toContain("UAE");
    }
  });
  it("counts Arabic headlines by letters, not bytes", () => {
    const a = { ...ad, headlines: ["خدمات التأشيرات", "b", "c"] };
    const d = buildPlan(plan({ adGroups: [{ name: "A", keywords: [{
      text: "تأشيرة", match: "EXACT" }], ads: [a] }] }));
    expect(d.ready).toBe(true);
  });
});

const row = (term: string, cost: number, clicks: number, conv = 0,
  campaignId = "1") => ({ term, cost, clicks, conversions: conv,
  campaignId, adGroupId: "9", currency: "AED" });
const ctx = { brand: ["acme"], brandCampaigns: ["2"], minCost: 20 };

