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
    ["two concepts with one world", "body.concepts.2.world",
      "the roastery floor", "body.concepts.2.world"],
    ["a picture whose spelling is not checked",
      "body.pictures.1.spellingChecked", false,
      "body.pictures.1.spellingChecked"],
    ["Blender with no exact shape named", "body.pictures.4.exactShapeOf",
      undefined, "body.pictures.4.exactShapeOf"],
    ["a clay layout route", "body.pictures.0.route", "clay-layout",
      "body.pictures.0.route"],
    ["a winner that is not premium", "body.choice.winner", "quoz-map",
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
  it("rejects a ranking that is not 1 to 5", () => {
    expect(run("body.ranking.4.rank", 4)).toBe("body.ranking");
  });
});
