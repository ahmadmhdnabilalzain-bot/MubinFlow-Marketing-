import { describe, expect, it } from "vitest";
import { MarketingLandingPageSpec }
  from "../src/marketing-art-landing-page-spec";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("landing-page-spec");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingLandingPageSpec, withPath(good, p, v));

describe("landing-page-spec", () => {
  it("accepts the pack's example", () => {
    const r = MarketingLandingPageSpec.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing gate basis", "body.purpose.basisForGate", undefined],
    ["a missing offer", "body.purpose.offer", undefined],
    ["a main action type that is not listed",
      "body.purpose.mainAction.type", "sms"],
    ["a launch date that is words", "body.launchAndTestPlan.launchDate",
      "January 5"],
    ["a field flag that is text",
      "body.formAndContactRoute.fields.0.required", "yes"],
    ["a release level of 3", "body.launchAndTestPlan.pageRelease.level", 3],
    ["an owner that is not an agent", "body.pageStructure.0.owner", "robot"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});
