import { describe, expect, it } from "vitest";
import { MarketingStrategy } from "../src/marketing-art-marketing-strategy";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("marketing-strategy");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingStrategy, withPath(good, p, v));

describe("marketing-strategy", () => {
  it("accepts the pack's example", () => {
    const r = MarketingStrategy.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });

  const rows = (p: string) => p.split(".").reduce(
    (n: any, k) => n[k], good) as any[];
  const cut = (list: any[], n: number) =>
    Array.from({ length: n }, (_x, i) => list[i % list.length]);

  it.each([
    ["a missing KPI tree", "body.objectivesAndKpiTree.kpiTree", undefined],
    ["a channel budget that is not Money",
      "body.journeyAndChannelPlan.channels.0.aedPerMonth", "12,500"],
    ["a drop that is not a number",
      "body.journeyAndChannelPlan.journeyMap.0.dropPercent", "n/a"],
    ["a trigger action that is a number",
      "body.budgetAndForecast.decisionTriggers.0.action", 3],
    ["an impact above 5", "body.testAndLearnAgenda.assumptions.0.impact", 6],
    ["a missing ceiling check",
      "body.objectivesAndKpiTree.ceilingCheck", undefined],
    ["a first-sale contribution that is not Money",
      "body.budgetAndForecast.firstSaleContribution", "390"],
    ["a break-even with no basis",
      "body.budgetAndForecast.breakEvenReturnOnAdSpend.basis", undefined],
    ["missing image and wording rules",
      "body.audienceAndPositioning.imageAndWordingRules", undefined],
    ["a KPI unit outside the list",
      "body.objectivesAndKpiTree.kpiTree.0.unit", "count/wk"],
    ["a target with no basis",
      "body.objectivesAndKpiTree.targets.0.basis", undefined],
    ["a bridge unit outside the list",
      "body.budgetAndForecast.revenueBridge.0.unit", "AED a month"],
    ["a review date that is not a date",
      "body.reportingRhythm.day45Review", "mid February"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });

  it("rejects a review by a non-reviewer, at its path", () => {
    const review = { by: "copywriter", verdict: "agree",
      date: "2026-12-08" };
    expect(path("envelope.reviews", [review]))
      .toBe("envelope.reviews.0.by");
  });
  it("rejects a sign-off by the wrong agent, at its path", () => {
    const bad = withPath(good, "envelope.signOff",
      { by: "creative-director", date: "2026-12-09" });
    expect(firstIssuePath(MarketingStrategy, bad))
      .toBe("envelope.signOff.by");
  });

  describe("at most three objectives", () => {
    const list = rows("body.objectivesAndKpiTree.objectives");
    it("rejects four, at the table", () => {
      expect(path("body.objectivesAndKpiTree.objectives", cut(list, 4)))
        .toBe("body.objectivesAndKpiTree.objectives");
    });
    it("accepts three", () => {
      expect(path("body.objectivesAndKpiTree.objectives", cut(list, 3)))
        .toBe("");
    });
  });

  describe("three to five actions", () => {
    const list = rows("body.pageOne.actions");
    it.each([[0], [2], [6]])("rejects %i, at the table", (n) => {
      expect(path("body.pageOne.actions", cut(list, n)))
        .toBe("body.pageOne.actions");
    });
    it.each([[3], [5]])("accepts %i", (n) => {
      expect(path("body.pageOne.actions", cut(list, n))).toBe("");
    });
  });

  describe("first five tests", () => {
    const list = rows("body.testAndLearnAgenda.firstFiveTests");
    it("rejects six", () => {
      expect(path("body.testAndLearnAgenda.firstFiveTests", cut(list, 6)))
        .toBe("body.testAndLearnAgenda.firstFiveTests");
    });
  });

  describe("channel rows sum to the total monthly budget", () => {
    it("rejects a total that differs, at the channel table", () => {
      expect(path("body.pageOne.totalMonthlyBudget", "26000.00"))
        .toBe("body.journeyAndChannelPlan.channels");
    });
    it("rejects a row that changes the sum", () => {
      expect(path("body.journeyAndChannelPlan.channels.0.aedPerMonth",
        "12000.00")).toBe("body.journeyAndChannelPlan.channels");
    });
  });

  describe("a revenue bridge block for every scenario", () => {
    const list = rows("body.budgetAndForecast.revenueBridge");
    it("rejects a missing scenario, at the table", () => {
      const noBase = list.filter((r) => r.scenario !== "base");
      expect(path("body.budgetAndForecast.revenueBridge", noBase))
        .toBe("body.budgetAndForecast.revenueBridge");
    });
    const bridge = "body.budgetAndForecast.revenueBridge";
    it("rejects a block that does not end with a total line", () => {
      const cut = list.filter((r) => !/^total/i.test(r.line)
        || r.scenario !== "base");
      expect(path(bridge, cut)).toBe(bridge);
    });
    it("rejects a total that is not the sum of its lines", () => {
      const bad = list.map((r) => /^total/i.test(r.line)
        && r.scenario === "optimistic" ? { ...r, amount: 999 } : r);
      expect(path(bridge, bad)).toBe(bridge);
    });
    it("accepts all three", () => {
      expect(new Set(list.map((r) => r.scenario)).size).toBe(3);
    });
  });
});

describe("the strategy gives a set to lead with (LEDGER 4ll)", () => {
  const lead = (n: number) => Array.from({ length: n }, (_x, i) => ({
    belief: `belief ${i}`, moment: `moment ${i}`, proof: `proof ${i}` }));
  const p = "body.audienceAndPositioning.landingLeads";
  it("accepts several beliefs with their moments", () => {
    expect(path(p, lead(3))).toBe("");
  });
  it("refuses one belief for every concept", () => {
    expect(path(p, lead(1))).toBe(p);
  });
});
