import { describe, expect, it } from "vitest";
import {
  MarketingCreativeDirection,
} from "../src/marketing-art-creative-direction";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("creative-direction");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingCreativeDirection, withPath(good, p, v));

describe("creative-direction", () => {
  it("accepts the pack's example", () => {
    const r = MarketingCreativeDirection.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing insight", "body.theProblem.insight", undefined],
    ["a goal ceiling that is text", "body.summary.goal.ceilingCost", "260"],
    ["a missing guardrail", "body.testingPlan.guardrail", undefined],
    ["a score of 4", "body.territoriesExplored.0.scores.fit", 4],
    ["a ratio that is not listed", "body.executionsByChannel.0.ratio",
      "2x3"],
    ["a stop date that is words", "body.testingPlan.stopDate", "soon"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([
    ["two territories", "body.territoriesExplored",
      [(good.body as any).territoriesExplored[0],
        (good.body as any).territoriesExplored[1]]],
    ["one option", "body.productionAndBudget.options",
      [{ name: "A", scope: "x" }]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
});

describe("the direction's headline is advisory (LEDGER 4ku)", () => {
  it("accepts a headline marked advisory", () => {
    expect(firstIssuePath(MarketingCreativeDirection,
      withPath(good, "body.theIdea.headlineBinding", "advisory")))
      .toBe("");
  });
  it.each(["fixed", "required", "every-concept"])(
    "refuses a headline that binds the concepts (%s)", (v) => {
      expect(path("body.theIdea.headlineBinding", v))
        .toBe("body.theIdea.headlineBinding");
    });
});

describe("the direction fixes no words for the concepts (LEDGER 4ll)", () => {
  it.each(["The headline as written on every page", "Real unaltered "
    + "screens only", "Quote the line verbatim"])(
    "refuses a fixed row: %s", (row) => {
      expect(path("body.fixedAndFlexible.fixed.0", row))
        .toBe("body.fixedAndFlexible.fixed.0");
    });
  it("lets a fixed row name a colour or a logo", () => {
    expect(path("body.fixedAndFlexible.fixed.0",
      "The logo and its clear space")).toBe("");
  });
});
