import { describe, expect, it } from "vitest";
import { MarketingWebsiteLaunch } from "../src/marketing-art-website-launch";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-launch");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteLaunch, withPath(good, p, v));

describe("website-launch", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWebsiteLaunch.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a go-live time without a clock", "body.goLive.when", "2027-03-14"],
    ["a build version of zero", "body.signedVersions.build", 0],
    ["a watch of fewer than three rows", "body.postLaunchWatch", []],
    ["a check that is not one of five", "body.checklist.0.check", "seo"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("the checklist has each check once", () => {
    expect(path("body.checklist.1.check", "domain")).toBe("body.checklist");
  });
});
