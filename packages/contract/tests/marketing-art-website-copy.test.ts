import { describe, expect, it } from "vitest";
import { MarketingWebsiteCopy } from "../src/marketing-art-website-copy";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-copy");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteCopy, withPath(good, p, v));

describe("website-copy", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWebsiteCopy.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing reader", "body.brief.reader", undefined],
    ["a white dialect", "body.brief.arabic.register", "white dialect"],
    ["no pages", "body.pages", []],
    ["a page with no Arabic script", "body.pages.0.text.ar.body", "Home"],
    ["Arabic script in the English text", "body.pages.0.text.en.body",
      "دفاترك مرتبة"],
    ["a page with no call to action", "body.pages.1.callsToAction", []],
    ["a page that cites an unknown claim", "body.pages.0.evidence.0", "c9"],
    ["a claim type outside the list", "body.claimsList.0.type", "opinion"],
    ["a claim date in words", "body.claimsList.0.checked", "Monday"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("takes a title of any ordinary length (4za)", () => {
    expect(path("body.pages.0.text.en.seoTitle", "T".repeat(90))).toBe("");
  });
  it("rejects an uncertain claim marked supported", () => {
    const p = "body.claimsList.4.status";
    expect(path(p, "supported")).toBe(p);
  });
  it("rejects a claim that no page cites", () => {
    const p = "body.claimsList.4.id";
    expect(path(p, "c8")).toBe("body.pages.2.evidence.1");
  });
});
