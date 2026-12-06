import { describe, expect, it } from "vitest";
import { MarketingEscalation } from "../src/marketing-art-escalation";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("escalation");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingEscalation, withPath(good, p, v));

describe("escalation", () => {
  it("accepts the pack's example", () => {
    const r = MarketingEscalation.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no severity", "body.issue.severity", undefined],
    ["a severity outside the two", "body.issue.severity", "black"],
    ["a renewal risk outside the three", "body.impact.renewalRisk.level",
      "severe"],
    ["a cost that is a number", "body.options.0.cost", 2950],
    ["a timeline time that is words", "body.timeline.0.when", "noon"],
    ["a recommendation not among the options", "body.recommendation.option",
      "z"],
    ["one option only", "body.options",
      [{ label: "a", description: "d", cost: "1.00", risk: "r",
        clientEffect: "c", teamEffect: "t" }]],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});
