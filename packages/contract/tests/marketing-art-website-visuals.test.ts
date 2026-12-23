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
    ["a graphic made by someone else", "body.assets.6.maker", "blender"],
    ["no alt text", "body.assets.0.alt", undefined],
    ["a last review that is not agree", "body.promptReview", [
      { asset: "home-hero", verdict: "change", note: "x",
        date: "2027-06-10" },
    ]],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toContain(p.split(".").slice(0, 2).join("."));
  });
  it.each([
    ["one check only", "body.assets.0.checks", ["no text"]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
  it.each([
    ["an edit that names nothing", "body.assets.1.editOf", undefined,
      "body.assets.1.editOf"],
    ["an edit of itself", "body.assets.1.editOf", "home-hero-ring",
      "body.assets.1.editOf"],
    ["a picture redrawn from zero", "body.assets.3.route",
      "chosen-concept-picture", "body.assets.3.editOf"],
    ["a layer that is not an edit", "body.assets.1.route", "graphic",
      "body.assets.1.route"],
    ["Blender with no exact shape", "body.assets.5.exactShapeOf",
      undefined, "body.assets.5.exactShapeOf"],
    ["a word whose spelling is not checked",
      "body.assets.5.spellingChecked", false,
      "body.assets.5.spellingChecked"],
    ["a moving element with no layer", "body.plan.0.movingElements", 3,
      "body.plan.0.movingElements"],
    ["a base that is not the chosen picture", "body.base.asset",
      "home-hero-ring", "body.base.asset"],
    ["a client approval", "envelope.clientApproval", {
      name: "Dr Najma", role: "owner", date: "2027-06-17", proof: "mail" },
      "envelope.clientApproval"],
  ] as [string, string, unknown, string][])("rejects %s", (_n, p, v, at) => {
    expect(path(p, v)).toBe(at);
  });
  it("rejects a document not built from the concept pictures", () => {
    expect(path("envelope.builtFrom", [{ artifact: "brand-guidelines",
      version: 1 }])).toBe("envelope.builtFrom");
  });
});
