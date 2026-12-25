// Where a plan needs a number that is not known yet it says "not known"
// (with who gives it) and the document is provisional. No figure is
// ever assumed for the client (LEDGER 5dp, 5dq).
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
  "../src/marketing-open-figures";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const assumed = (v: unknown) => ({ assumed: v,
  basis: "the pack's benchmark for the sector",
  source: "skills/media-planner/benchmarks.md", date: "2027-01-20" });
const unknown = { notKnown: "the client's last year of sales",
  askedOf: "the owner" };
const prov = [{ field: "budget", basis: "open until the owner gives it" }];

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

describe("no figure of a plan is assumed", () => {
  const cases = [
    ["a line amount", MarketingBudgetAllocation, budget,
      "body.allocation.channelLines.0.amount", "12000.00"],
    ["an average order", MarketingBudgetAllocation, budget,
      "body.unitEconomics.averageOrder", "250.00"],
    ["a payback", MarketingStrategy, strategy,
      "body.budgetAndForecast.paybackMonths", 4],
    ["a pillar target", MarketingContentPillars, pillars,
      "body.pillars.list.0.target", { value: 4, unit: "posts" }],
  ] as const;
  it.each(cases)("refuses an assumed %s", (_n, schema, doc, p, v) => {
    const r = schema.safeParse(asProvisional(withPath(doc, p, assumed(v))));
    expect(r.success).toBe(false);
    expect(r.success ? "" : r.error.issues.map((i) => i.path.join("."))
      .join()).toContain(p);
  });
});

describe("a figure that is not known", () => {
  const P = "body.budgetAndForecast.funnel.0.rate";
  it("is read in a provisional document", () => {
    const r = MarketingStrategy.safeParse(
      asProvisional(withPath(strategy, P, unknown)));
    expect(r.success ? [] : r.error.issues.map((i) => i.path.join("."))
      .filter((x) => x === P)).toEqual([]);
  });
  it("holds a document not marked provisional", () => {
    expect(firstIssuePath(MarketingStrategy, withPath(strategy,
      "body.budgetAndForecast.targetCostPerCustomer", unknown)))
      .toBe("envelope.provisional");
  });
  it("lists each open figure by its path, and is never a number", () => {
    const d = withPath(budget, "body.allocation.channelLines.0.amount",
      unknown);
    expect(marketingUnconfirmedFigures(d.body))
      .toEqual(["allocation.channelLines.0.amount"]);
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
