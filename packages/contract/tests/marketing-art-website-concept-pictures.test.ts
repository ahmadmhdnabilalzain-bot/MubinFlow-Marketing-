import { describe, expect, it } from "vitest";
import {
  MarketingWebsiteConceptPictures,
  marketingChosenDesign,
} from "../src/marketing-art-website-concept-pictures";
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
    ["two concepts with one headline", "body.concepts.1.headline",
      "From bean to cup", "body.concepts.1.headline"],
    ["a hero-only picture, wider than tall", "body.pictures.0.page",
      { width: 2400, height: 1350 }, "body.pictures.0.page"],
    ["a picture that is not the full landing page",
      "body.pictures.0.target", "hero scene", "body.pictures.0.target"],
    ["a chosen design that fails the hero judgement",
      "body.choice.heroCheck.passed", false, "body.choice.heroCheck"],
    ["a picture whose spelling is not checked", "body.pictures.1",
      { ...good.body.pictures[1]!, words: ["Roastery"],
        spellingChecked: false }, "body.pictures.1.spellingChecked"],
    ["Blender with no exact shape named", "body.pictures.0.route",
      "blender-exact-shape", "body.pictures.0.exactShapeOf"],
    ["a concept with no picture", "body.pictures",
      good.body.pictures.slice(1), "body.pictures"],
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
  it("rejects two concepts with one layout and one palette", () => {
    const twin = withPath(withPath(good, "body.concepts.2.layout",
      good.body.concepts[0]!.layout), "body.concepts.2.palette",
    good.body.concepts[0]!.palette);
    expect(firstIssuePath(MarketingWebsiteConceptPictures, twin))
      .toBe("body.concepts.2.layout");
    const apart = withPath(good, "body.concepts.2.layout",
      good.body.concepts[0]!.layout);
    expect(MarketingWebsiteConceptPictures.safeParse(apart).success)
      .toBe(true);
  });
  it("rejects a ranking with a gap", () => {
    expect(run("body.ranking.4.rank", 4)).toBe("body.ranking");
  });
  it("rejects a shortlist with a picture that is not premium", () => {
    const two = ["drum-glow", "quoz-map"];
    const at = withPath(withPath(good, "body.shortlist", two),
      "body.clientPick.order", two);
    expect(firstIssuePath(MarketingWebsiteConceptPictures, at))
      .toBe("body.shortlist.1");
  });
  it("rejects a pick that is not on the director's shortlist", () => {
    const first = ["cup-layers", "drum-glow", "bean-path"];
    const at = withPath(withPath(good, "body.clientPick.pick",
      "cup-layers"), "body.clientPick.order", first);
    expect(MarketingWebsiteConceptPictures.safeParse(at).success)
      .toBe(false);
    const heroed = withPath(at, "body.clientPick.heroCheck",
      { ...good.body.choice.heroCheck });
    expect(MarketingWebsiteConceptPictures.safeParse(heroed).success)
      .toBe(true);
    const narrow = withPath(withPath(heroed, "body.shortlist",
      ["drum-glow", "bean-path"]), "body.clientPick.order",
      ["drum-glow", "bean-path"]);
    expect(firstIssuePath(MarketingWebsiteConceptPictures, narrow))
      .toBe("body.clientPick.pick");
  });
  it("lets the client pick past the winner, with its hero check", () => {
    const heroCheck = { ...good.body.choice.heroCheck };
    const other = withPath(good, "body.clientPick.pick", "cup-layers");
    const order = ["cup-layers", "drum-glow", "bean-path"];
    const base = withPath(other, "body.clientPick.order", order);
    expect(firstIssuePath(MarketingWebsiteConceptPictures, base))
      .toBe("body.clientPick.heroCheck");
    const ok = withPath(base, "body.clientPick.heroCheck", heroCheck);
    expect(MarketingWebsiteConceptPictures.safeParse(ok).success)
      .toBe(true);
  });
  it("builds the client's pick on a client job, not the winner", () => {
    const body = withPath(good, "body.clientPick.pick", "cup-layers").body;
    expect(marketingChosenDesign(body, "client")).toBe("cup-layers");
    expect(body.choice.winner).toBe("drum-glow");
  });
  it("has no design before a pick, and none from the wrong chooser", () => {
    const none = { ...good.body, clientPick: undefined };
    expect(marketingChosenDesign(none, "client")).toBeNull();
    expect(marketingChosenDesign(good.body, "agency-only")).toBeNull();
    const owner = withPath(good, "body.clientPick.by.role", "owner").body;
    expect(marketingChosenDesign(owner, "agency-only")).toBe("drum-glow");
    expect(marketingChosenDesign(owner, "client")).toBeNull();
  });
});
