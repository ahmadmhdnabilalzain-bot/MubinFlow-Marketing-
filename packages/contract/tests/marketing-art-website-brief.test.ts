import { describe, expect, it } from "vitest";
import { MarketingWebsiteBrief } from "../src/marketing-art-website-brief";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-brief");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteBrief, withPath(good, p, v));

describe("website-brief", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWebsiteBrief.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a page priority outside the three", "body.pages.0.priority", "now"],
    ["a launch date in words", "body.launchAndApproval.launchDate", "March"],
    ["a budget that is a number", "body.limits.budget", 38000],
    ["no default language", "body.languages.defaultLanguage", undefined],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});

describe("the brief fixes no headline (LEDGER 4ku)", () => {
  it.each(["body.headline", "body.pages.0.headline",
    "body.limits.requiredHeadline"])("refuses a headline at %s", (p) => {
    expect(path(p, "You approve every piece.")).toBeTruthy();
  });
});

describe("the brief pins no wording for the concepts (LEDGER 4ll)", () => {
  it.each(["Headline set by the brief", "Use the brand line VERBATIM",
    "Screens as written, unaltered"])("refuses an out-of-scope row: %s",
    (row) => {
      expect(path("body.limits.outOfScope.0", row))
        .toBe("body.limits.outOfScope.0");
    });
});
