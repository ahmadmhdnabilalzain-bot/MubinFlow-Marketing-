import { describe, expect, it } from "vitest";
import { MarketingLifecycleReport } from
  "../src/marketing-art-lifecycle-report";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("lifecycle-report");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingLifecycleReport, withPath(good, p, v));

describe("lifecycle-report", () => {
  it("accepts the pack's example", () => {
    const r = MarketingLifecycleReport.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it("accepts a client with a lead stage", () => {
    const stage = { leadsBySource: [{ source: "Web",
      leads: { value: 5, unit: "count" },
      winRate: { value: 20, unit: "percent" } }], firstTouch: "under 5 minutes",
      qualifiedRate: { value: 40, unit: "percent" },
      staleDeals: { value: 2, unit: "count" } };
    expect(path("body.crmAndPipeline.leadStage", stage)).toBe("");
  });
  it.each([
    ["no sent count", "body.whatsappAndSms.whatsapp.sent", undefined],
    ["a refusal rate with no after", "body.whatsappAndSms.refusalRate",
      { before: { value: 14, unit: "percent" } }],
    ["a missing held-out reason", "body.listHealth.heldOut.why", undefined],
    ["a missing flags line", "body.crmAndPipeline.flags", undefined],
    ["a missing cut-off date", "body.period.dataCutOff", undefined],
    ["a month in words", "body.period.month", "January 2027"],
    ["revenue that is a number", "body.flows.rows.0.revenue", 4002],
    ["entrants that are text", "body.flows.rows.0.entrants", "410"],
    ["a rate above 100 per cent", "body.listHealth.rates.bounce",
      { value: 120, unit: "percent" }],
    ["a review by the author", "envelope.reviews",
      [{ by: "crm-email-specialist", verdict: "agree",
        date: "2027-02-04" }]],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "envelope.reviews" ? "envelope.reviews.0.by"
      : p === "body.listHealth.rates.bounce" ? `${p}.value` : p;
    expect(path(p, value)).toBe(want);
  });
  it.each([
    ["two headline lines", "body.headline", ["a", "b"]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
});
