import { describe, expect, it } from "vitest";
import {
  MarketingResourceConfirmation,
} from "../src/marketing-art-resource-confirmation";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("resource-confirmation");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingResourceConfirmation, withPath(good, p, v));

describe("resource-confirmation", () => {
  it("accepts the pack's example", () => {
    const r = MarketingResourceConfirmation.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["hours that are text", "body.people.0.availableHours", "30"],
    ["a load in the wrong unit", "body.people.0.load.unit"
      , "hours"],
    ["a cost that is not Money", "body.hours.costToServe.0.amount", 14200],
    ["a month outside 1 to 3", "body.hours.costToServe.0.month", 4],
    ["a renewal that is not a date", "body.tools.tools.0.renews", "March"],
    ["a start date in words", "body.startDate.date", "early January"],
    ["a load above 80 with no one deciding", "body.people.1.decidedBy",
      undefined],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "body.people.0.load.unit" ? "body.people.0.load"
      : p;
    expect(path(p, value)).toBe(want);
  });
});
