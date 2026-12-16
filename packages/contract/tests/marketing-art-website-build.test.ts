import { describe, expect, it } from "vitest";
import { MarketingWebsiteBuild } from "../src/marketing-art-website-build";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-build");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteBuild, withPath(good, p, v));

describe("website-build", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWebsiteBuild.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing staging URL", "body.round.stagingUrl", undefined],
    ["a round number of zero", "body.round.round", 0],
    ["a check result not listed", "body.buildAndTests.checks.0.result",
      "maybe"],
    ["an event with no name", "body.tracking.events.0.event", undefined],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects round 1 with findings of an earlier round", () => {
    expect(path("body.round.round", 1))
      .toBe("body.findingsOfTheLastRound");
  });
  it("rejects a later round with no findings", () => {
    const p = "body.findingsOfTheLastRound";
    expect(path(p, { notApplicable: "none" })).toBe(p);
  });
  it("rejects a blocking point closed by someone else", () => {
    const p = "body.findingsOfTheLastRound.points.0.closedBy";
    expect(path(p, "seo-specialist")).toBe(p);
  });
});
