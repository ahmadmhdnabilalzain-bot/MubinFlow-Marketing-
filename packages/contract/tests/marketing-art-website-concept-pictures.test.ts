import { describe, expect, it } from "vitest";
import { MarketingWebsiteConceptPictures }
  from "../src/marketing-art-website-concept-pictures";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-concept-pictures");
const run = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteConceptPictures, withPath(good, p, v));
const fourConcepts = good.body.concepts.slice(0, 4);

describe("website-concept-pictures", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWebsiteConceptPictures.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["fewer than five concepts", "body.concepts", fourConcepts,
      "body.concepts"],
    ["two concepts with one device", "body.concepts.1.device",
      "a thread of light", "body.concepts.1.device"],
    ["two concepts with one composition", "body.concepts.2.composition",
      "a low wide line", "body.concepts.2.composition"],
    ["a picture whose spelling is not checked",
      "body.pictures.1.spellingChecked", false,
      "body.pictures.1.spellingChecked"],
    ["Blender with no exact shape named", "body.pictures.0.route",
      "blender-exact-shape", "body.pictures.0.exactShapeOf"],
    ["a 2K picture for a draft that was not fit", "body.sketches.3.fit",
      "not fit", "body.pictures.2.concept"],
    ["a picture before its concept's draft", "body.sketches",
      good.body.sketches.slice(1), "body.sketches"],
    ["a draft that is not 1K", "body.sketches.0.size", "2K",
      "body.sketches.0.size"],
    ["a client shown the clean original", "body.pictures.0.previewFile",
      "concepts/bean-path.png", "body.pictures.0.previewFile"],
    ["a clay layout route", "body.pictures.0.route", "clay-layout",
      "body.pictures.0.route"],
    ["a winner that is not ranked", "body.choice.winner", "quoz-map",
      "body.choice.winner"],
    ["a client approval", "envelope.clientApproval", {
      name: "Hadi", role: "owner", date: "2026-12-23", proof: "mail" },
      "envelope.clientApproval"],
    ["a sign-off by someone else", "envelope.signOff.by", "web-developer",
      "envelope.signOff.by"],
  ] as [string, string, unknown, string][])("rejects %s", (_n, p, v, at) => {
    expect(run(p, v)).toBe(at);
  });
  it("rejects a last prompt review that is not agree", () => {
    expect(run("body.promptReview", [{ concept: "bean-path",
      by: "generation-specialist", verdict: "change", note: "x",
      date: "2026-12-20" }])).toBe("body.promptReview");
  });
  it("rejects a ranking with a gap", () => {
    expect(run("body.ranking.2.rank", 5)).toBe("body.ranking");
  });
});
