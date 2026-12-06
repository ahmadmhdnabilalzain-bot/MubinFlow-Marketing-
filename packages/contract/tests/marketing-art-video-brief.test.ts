import { describe, expect, it } from "vitest";
import { MarketingVideoBrief } from "../src/marketing-art-video-brief";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("video-brief");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingVideoBrief, withPath(good, p, v));

describe("video-brief", () => {
  it("accepts the pack's example", () => {
    const r = MarketingVideoBrief.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing why now", "body.briefSummary.whyNow", undefined],
    ["seconds that are text", "body.shotList.shots.0.seconds", "5"],
    ["a ratio outside the list", "body.deliverySpecification.masterRatio",
      "3x2"],
    ["a publication date without a time",
      "body.deliverySpecification.dates.publication", "2027-02-11"],
    ["a claim without its limits", "body.claimsAndRights.claims.0.limits",
      undefined],
    ["a cut-down length that is text",
      "body.deliverySpecification.length.cutDowns.0.seconds", "15"],
    ["a beat time that is text", "body.script.beats.0.time", "0-2"],
    ["no beats", "body.script.beats", []],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});
