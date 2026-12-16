import { describe, expect, it } from "vitest";
import { MarketingWebsiteVisuals }
  from "../src/marketing-art-website-visuals";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-visuals");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteVisuals, withPath(good, p, v));

describe("website-visuals", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWebsiteVisuals.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a kind that is not listed", "body.assets.0.kind", "video"],
    ["a graphic made by someone else", "body.assets.2.maker", "blender"],
    ["one check only", "body.assets.0.checks", ["no text"]],
    ["no alt text", "body.assets.0.alt", undefined],
    ["a last review that is not agree", "body.promptReview", [
      { asset: "home-hero", verdict: "change", note: "x",
        date: "2027-06-10" },
    ]],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toContain(p.split(".").slice(0, 2).join("."));
  });
  it("rejects a document not built from the concept", () => {
    expect(path("envelope.builtFrom", [{ artifact: "brand-guidelines",
      version: 1 }])).toBe("envelope.builtFrom");
  });
});
