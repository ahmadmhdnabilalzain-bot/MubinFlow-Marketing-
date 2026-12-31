// Where a plan needs a number the client has not given: the forecast of
// the strategy, every amount of the budget, a pillar target. Each takes
// "not known" (with who gives it), never a guessed figure (5dq); a
// document that carries one is provisional.
import { describe, expect, it } from "vitest";
import { MarketingBudgetAllocation } from
  "../src/marketing-art-budget-allocation";
import { MarketingStrategy } from "../src/marketing-art-marketing-strategy";
import { MarketingContentPillars } from
  "../src/marketing-art-content-pillars";
import { MarketingContentCalendar } from
  "../src/marketing-art-content-calendar";
import { marketingKnownValue } from "../src/marketing-fields";
import { marketingUnconfirmedFigures } from
  "../src/marketing-assumed-figures";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

/** The old form of a guessed figure: every door refuses it now. */
const assumed = (v: unknown) => ({ assumed: v,
  basis: "the pack's benchmark for the sector",
  source: "skills/media-planner/benchmarks.md", date: "2027-01-20" });
const unknown = { notKnown: "the client's last year of sales",
  askedOf: "account-manager" };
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

describe("the budget allocation takes not known, never a guess", () => {
  const cases: [string, string, unknown][] = [
    ["a line amount", "body.allocation.channelLines.0.amount",
      assumed("12000.00")],
    ["a ceiling", "body.allocation.channelLines.0.ceiling",
      assumed("2.00")],
    ["a platform daily budget",
      "body.pacing.platformLimits.0.dailyBudget", assumed("100.00")],
  ];
  it.each(cases)("refuses a guess for %s", (_n, p, v) => {
    const bad = MarketingBudgetAllocation.safeParse(
      asProvisional(withPath(budget, p, v)));
    expect(bad.success ? [] : bad.error.issues.map((i) =>
      i.path.join("."))).toContain(p);
  });
  it("reads a forecast figure that is not known", () => {
    const p = "body.allocation.channelLines.0.forecast.low";
    expect(firstIssuePath(MarketingBudgetAllocation,
      asProvisional(withPath(budget, p, unknown)))).not.toBe(p);
  });
  it("holds a not-known amount in a document not marked provisional", () => {
    const d = withPath(budget, "body.allocation.reserve.amount", unknown);
    expect(firstIssuePath(MarketingBudgetAllocation, d))
      .toBe("envelope.provisional");
  });
  it("lists each unconfirmed figure by its path", () => {
    const d = withPath(budget, "body.allocation.channelLines.0.amount",
      unknown);
    expect(marketingUnconfirmedFigures(d.body))
      .toEqual(["allocation.channelLines.0.amount"]);
  });
});

describe("a client's own fact is stated or not given", () => {
  const given = { notKnown: "the client does not know",
    askedOf: "account-manager" };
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

describe("the strategy forecast takes not known", () => {
  it.each([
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

describe("a pillar target takes not known, never a guess", () => {
  it("refuses a guessed target", () => {
    const d = asProvisional(withPath(pillars,
      "body.pillars.list.0.target", assumed({ value: 4, unit: "posts" })));
    expect(MarketingContentPillars.safeParse(d).success).toBe(false);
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
  it("is the number, or nothing when it is not known", () => {
    expect(marketingKnownValue("5.00")).toBe("5.00");
    expect(marketingKnownValue(unknown)).toBeUndefined();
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
