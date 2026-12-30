// Where a plan needs a number the client has not given: the forecast of
// the strategy, every amount of the budget, a pillar target. Each takes
// an assumed value (with its basis) or "not known" (with who gives it),
// never an invented figure; a document that carries one is provisional.
import { describe, expect, it } from "vitest";
import { MarketingBudgetAllocation } from
  "../src/marketing-art-budget-allocation";
import { MarketingStrategy } from "../src/marketing-art-marketing-strategy";
import { MarketingContentPillars } from
  "../src/marketing-art-content-pillars";
import { MarketingContentCalendar } from
  "../src/marketing-art-content-calendar";
import { marketingFigureValue } from "../src/marketing-fields";
import { marketingUnconfirmedFigures } from
  "../src/marketing-assumed-figures";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const assumed = (v: unknown) => ({ assumed: v,
  basis: "the pack's benchmark for the sector",
  source: "skills/media-planner/benchmarks.md", date: "2027-01-20" });
const unknown = { notKnown: "the client's last year of sales",
  askedOf: "the owner" };
const prov = [{ field: "budget", basis: "assumed until the owner confirms",
  owner: "performance-lead" }];

const budget = loadFixture("budget-allocation");
const strategy = loadFixture("marketing-strategy");
const pillars = loadFixture("content-pillars");
const calendar = loadFixture("content-calendar");
/** A provisional document: marked, and not yet approved or released. */
function asProvisional(d: unknown) {
  const x = structuredClone(withPath(d, "envelope.provisional", prov));
  delete x.envelope.release;
  delete x.envelope.clientApproval;
  x.envelope.status = "signed-off";
  return x;
}

describe("the budget allocation takes assumed and not known", () => {
  const cases: [string, string, unknown][] = [
    ["a line amount", "body.allocation.channelLines.0.amount",
      assumed("12000.00")],
    ["a ceiling", "body.allocation.channelLines.0.ceiling",
      assumed("2.00")],
    ["a platform daily budget",
      "body.pacing.platformLimits.0.dailyBudget", assumed("100.00")],
    ["a forecast figure", "body.allocation.channelLines.0.forecast.low",
      unknown],
  ];
  it.each(cases)("reads %s", (_n, p, v) => {
    const at = firstIssuePath(MarketingBudgetAllocation,
      asProvisional(withPath(budget, p, v)));
    expect(at).not.toBe(p);
  });
  it("keeps the sums when an assumed amount is the same number", () => {
    const d = asProvisional(withPath(budget,
      "body.allocation.channelLines.0.amount",
      assumed(budget.body.allocation.channelLines[0].amount)));
    const r = MarketingBudgetAllocation.safeParse(d);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it("still checks the sums over assumed amounts", () => {
    const d = asProvisional(withPath(budget,
      "body.allocation.channelLines.0.amount", assumed("13000.00")));
    expect(firstIssuePath(MarketingBudgetAllocation, d))
      .toBe("body.allocation.envelope");
  });
  it("holds a document with an assumed amount that is not provisional",
    () => {
      const d = withPath(budget, "body.allocation.reserve.amount",
        assumed(budget.body.allocation.reserve.amount));
      expect(firstIssuePath(MarketingBudgetAllocation, d))
        .toBe("envelope.provisional");
    });
  it("lists each unconfirmed figure by its path", () => {
    const d = withPath(budget, "body.allocation.channelLines.0.amount",
      assumed(budget.body.allocation.channelLines[0].amount));
    expect(marketingUnconfirmedFigures(d.body))
      .toEqual(["allocation.channelLines.0.amount"]);
  });
});

describe("a client's own fact is stated or not given", () => {
  const given = { notKnown: "the client does not know",
    askedOf: "client-owner" };
  it.each([
    [MarketingBudgetAllocation, budget, "body.unitEconomics.averageOrder"],
    [MarketingBudgetAllocation, budget, "body.unitEconomics.costCeiling"],
    [MarketingBudgetAllocation, budget, "body.allocation.envelope"],
    [MarketingStrategy, strategy,
      "body.budgetAndForecast.contributionPerSale"],
    [MarketingStrategy, strategy,
      "body.budgetAndForecast.firstSaleContribution"],
  ] as const)("refuses an assumed one and names it: %#", (s, d, p) => {
    const bad = s.safeParse(asProvisional(withPath(d, p,
      assumed("90.00"))));
    expect(bad.success ? [] : bad.error.issues.map((i) =>
      i.path.join("."))).toContain(p);
    const open = s.safeParse(asProvisional(withPath(d, p, given)));
    expect(open.success ? [] : open.error.issues.filter((i) =>
      i.path.join(".") === p)).toEqual([]);
  });
});

describe("the strategy forecast takes assumed and not known", () => {
  it.each([
    ["a payback", "body.budgetAndForecast.paybackMonths", assumed(4)],
    ["a funnel rate", "body.budgetAndForecast.funnel.0.rate", unknown],
    ["a bridge amount", "body.budgetAndForecast.revenueBridge.0.amount",
      unknown],
  ])("reads %s", (_n, p, v) => {
    const d = asProvisional(withPath(strategy, p, v));
    const r = MarketingStrategy.safeParse(d);
    expect(r.success ? [] : r.error.issues.map((i) => i.path.join("."))
      .filter((x) => x === p)).toEqual([]);
  });
  it("holds an unconfirmed figure in a document not marked provisional",
    () => {
      const d = withPath(strategy,
        "body.budgetAndForecast.targetCostPerCustomer", unknown);
      expect(firstIssuePath(MarketingStrategy, d))
        .toBe("envelope.provisional");
    });
});

describe("a pillar target takes assumed and not known", () => {
  it("reads an assumed target", () => {
    const d = asProvisional(withPath(pillars,
      "body.pillars.list.0.target", assumed({ value: 4, unit: "posts" })));
    const r = MarketingContentPillars.safeParse(d);
    expect(r.success ? [] : r.error.issues.map((i) => i.path.join(".")))
      .not.toContain("body.pillars.list.0.target");
  });
  it("reads a target that is not known", () => {
    const d = asProvisional(withPath(pillars,
      "body.pillars.list.0.target", unknown));
    const r = MarketingContentPillars.safeParse(d);
    expect(r.success ? [] : r.error.issues.map((i) => i.path.join(".")))
      .not.toContain("body.pillars.list.0.target");
  });
});

describe("the value of a figure", () => {
  it("is the number, the assumed number, or nothing", () => {
    expect(marketingFigureValue("5.00")).toBe("5.00");
    expect(marketingFigureValue(assumed("5.00"))).toBe("5.00");
    expect(marketingFigureValue(unknown)).toBeUndefined();
  });
});

describe("a content calendar may span two months, up to six weeks", () => {
  const span = { from: "2027-02-15", to: "2027-03-14" };
  const slots = (d: any, rows: any[]) =>
    withPath(d, "body.postSlots", rows);
  const rows = (id: string, slot: string) =>
    ({ id, slot, platform: "instagram" });
  it("keeps one calendar month without a span", () => {
    const d = withPath(calendar, "body.postSlots.0.id", "rim_202703_001");
    expect(firstIssuePath(MarketingContentCalendar, d))
      .toBe("body.postSlots.0.id");
  });
  it("accepts a post of the second month inside the span", () => {
    let d: any = withPath(calendar, "body.calendarHeader.span", span);
    d = withPath(d, "body.postSlots.0",
      rows("rim_202702_001", "2027-02-16 12:30"));
    d = withPath(d, "body.postSlots.1",
      rows("rim_202703_002", "2027-03-02 19:30"));
    const r = MarketingContentCalendar.safeParse(d);
    const at = r.success ? [] : r.error.issues.map((i) => i.path.join("."));
    expect(at).not.toContain("body.postSlots.1.id");
    expect(at).not.toContain("body.postSlots.1.slot");
    expect(at).not.toContain("body.calendarHeader.span");
  });
  it("takes a span longer than six weeks (rule 4za)", () => {
    const d = withPath(calendar, "body.calendarHeader.span",
      { from: "2027-02-01", to: "2027-03-20" });
    expect(firstIssuePath(MarketingContentCalendar, d))
      .toBe("");
  });
  it("refuses a span that runs past the second month", () => {
    const d = withPath(calendar, "body.calendarHeader.span",
      { from: "2027-02-20", to: "2027-04-02" });
    expect(firstIssuePath(MarketingContentCalendar, d))
      .toBe("body.calendarHeader.span");
  });
  it("refuses a post dated outside the span", () => {
    let d: any = withPath(calendar, "body.calendarHeader.span", span);
    d = slots(d, [rows("rim_202702_001", "2027-02-01 12:30"),
      ...calendar.body.postSlots.slice(1)]);
    expect(firstIssuePath(MarketingContentCalendar, d))
      .toBe("body.postSlots.0.slot");
  });
});
