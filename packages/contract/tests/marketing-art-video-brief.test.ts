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
    ["seconds that are text", "body.shotList.0.seconds", "5"],
    ["a ratio outside the list", "body.deliverySpecification.masterRatio",
      "3x2"],
    ["a publication date in words",
      "body.deliverySpecification.dates.publication", "11 February"],
    ["a beat time that is text", "body.script.0.time", "0-2"],
    ["no beats", "body.script", []],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});
