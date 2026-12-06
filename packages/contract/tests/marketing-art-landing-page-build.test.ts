import { describe, expect, it } from "vitest";
import { MarketingLandingPageBuild }
  from "../src/marketing-art-landing-page-build";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("landing-page-build");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingLandingPageBuild, withPath(good, p, v));

describe("landing-page-build", () => {
  it("accepts the pack's example", () => {
    const r = MarketingLandingPageBuild.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing platform", "body.stackAndReason.platform", undefined],
    ["a budget that is text", "body.performance.budget.html", "30 KB"],
    ["a lab LCP in the wrong shape", "body.performance.lab.lcp", 2.1],
    ["upkeep that is not Money", "body.stackAndReason.yearlyUpkeep", 0],
    ["a restore point that is words",
      "body.restorePointAndRollback.restorePointTime", "last night"],
    ["a page direction that is not listed", "body.summary.pages.0.dir",
      "up"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a client approval dated before the document", () => {
    expect(path("envelope.clientApproval.date", "2026-12-03"))
      .toBe("envelope.clientApproval.date");
  });
});
