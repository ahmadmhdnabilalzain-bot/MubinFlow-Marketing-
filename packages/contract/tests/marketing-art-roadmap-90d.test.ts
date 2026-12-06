import { describe, expect, it } from "vitest";
import { MarketingRoadmap90d } from "../src/marketing-art-roadmap-90d";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("roadmap-90d");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingRoadmap90d, withPath(good, p, v));

describe("roadmap-90d", () => {
  it("accepts the pack's example", () => {
    const r = MarketingRoadmap90d.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing review rhythm", "body.reviewRhythm", undefined],
    ["a milestone date that is words",
      "body.phaseLaunch.milestones.0.date", "mid April"],
    ["a budget that is a number", "body.quarter.monthlyBudget", 18000],
    ["a milestone id without its number",
      "body.phaseFoundations.milestones.0.id", "Milestone"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });

  it("rejects two outcomes, at the list", () => {
    const two = good.body.quarter.outcomes.slice(0, 2);
    expect(path("body.quarter.outcomes", two))
      .toBe("body.quarter.outcomes");
  });
  it("rejects a quarter that ends before it starts", () => {
    expect(path("body.quarter.endDate", "2027-03-01"))
      .toBe("body.quarter.endDate");
  });
  it("rejects a dependency on a milestone that does not exist", () => {
    expect(path("body.phaseLaunch.milestones.0.dependsOn", ["M99"]))
      .toBe("body.phaseLaunch.milestones.0.dependsOn.0");
  });
  it("rejects a milestone id used twice", () => {
    expect(path("body.phaseLaunch.milestones.0.id", "M1"))
      .toBe("body.phaseLaunch.milestones.0.id");
  });
  it("rejects a critical path through an unknown milestone", () => {
    expect(path("body.criticalPath.chain", ["M1", "M40"]))
      .toBe("body.criticalPath.chain.1");
  });
});
