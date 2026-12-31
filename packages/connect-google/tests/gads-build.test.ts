import { describe, expect, it } from "vitest";
import { buildPlan, planWhy, printDryRun, wasteReport, type Plan }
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
  it("prints each change and says none was sent", () => {
    const t = printDryRun(buildPlan(plan()));
    expect(t).toContain("11 changes, none sent");
    expect(t).toContain("[ad] responsive search ad");
  });
  it("refuses a plan with limits broken, writing nothing", () => {
    const bad = plan({ adGroups: [{ name: "A", keywords: [], ads: [{
      ...ad, headlines: ["x".repeat(31), "b", "c"] }] }] });
    const w = planWhy(bad).join(" | ");
    expect(w).toContain("no keywords");
    expect(w).toContain("over 30 characters");
    const d = buildPlan(bad);
    expect(d.ready).toBe(false);
    expect(d.changes).toEqual([]);
    expect(printDryRun(d)).toContain("NOT READY");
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

describe("search-term waste", () => {
  const rows = [row("visa agent dubai", 100, 20, 3),
    row("visa office hours", 45, 12), row("visa jobs dubai", 30, 9),
    row("acme visa", 15, 4, 0, "1"), row("acme visa", 10, 3, 0, "2"),
    row("visa quote", 3, 1)];
  const r = wasteReport(rows, ctx);
  it("flags each kind and never a converting term", () => {
    const by = Object.fromEntries(r.proposals.map((p) => [p.reason, p]));
    expect(by["no-conversion"]).toMatchObject({ text: "visa office hours",
      match: "EXACT", saves: 45 });
    expect(by["irrelevant-intent"]).toMatchObject({ text: "jobs",
      match: "PHRASE" });
    expect(by["brand-leak"]).toMatchObject({ campaignId: "1",
      saves: 15 });
    expect(r.proposals.some((p) => p.text === "visa agent dubai"))
      .toBe(false);
  });
  it("leaves brand terms in the brand campaign and small spend", () => {
    expect(r.proposals.some((p) => p.campaignId === "2")).toBe(false);
    expect(r.proposals.some((p) => p.text === "visa quote")).toBe(false);
  });
  it("totals waste and share of spend", () => {
    expect(r.wasted).toBe(90);
    expect(r.spendRead).toBe(203);
    expect(r.share).toBeCloseTo(90 / 203);
    expect(r.notes[0]).toContain("person approves");
  });
});
