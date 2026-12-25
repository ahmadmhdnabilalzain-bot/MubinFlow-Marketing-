import { describe, expect, it } from "vitest";
import {
  MarketingResourceConfirmation,
} from "../src/marketing-art-resource-confirmation";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("resource-confirmation");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingResourceConfirmation, withPath(good, p, v));
const dash = { notApplicable: "-" };

describe("resource-confirmation", () => {
  it("accepts the pack's example", () => {
    const r = MarketingResourceConfirmation.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["hours that are text", "body.people.0.availableHours", "30"],
    ["a cost that is not Money", "body.hours.costToServe.0.amount", 14200],
    ["a cost row for month 2", "body.hours.costToServe.0.month", 2],
    ["a seat outside the list", "body.tools.seats.0.seat", "bought"],
    ["a start date in words", "body.startDate.date", "early January"],
    ["a missing decider", "body.people.0.decidedBy", undefined],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([
    ["a dash for a person who is not an agent",
      "body.people.5.availableHours", dash, "body.people.5.availableHours"],
    ["a load above 80 per cent held",
      "body.people.2.decision", "hold", "body.people.2.decision"],
    ["a holder who is a freelancer",
      "body.tools.accessGrants.0.holder", "freelancer",
      "body.tools.accessGrants.0.holder"],
    ["an agent with an expiry date",
      "body.tools.accessGrants.0.expiry", "2027-02-28",
      "body.tools.accessGrants.0.expiry"],
    ["a dashed cost for a tool that is not excluded",
      "body.tools.terms.0.costMonthly", dash,
      "body.tools.terms.0.costMonthly"],
  ])("rejects %s, by the template's rule", (_n, p, value, want) => {
    expect(path(p, value)).toBe(want);
  });
});
