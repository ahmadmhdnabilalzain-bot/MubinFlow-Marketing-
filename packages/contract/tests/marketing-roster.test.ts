import { describe, expect, it } from "vitest";
import {
  MarketingCompositePass,
  MarketingGenerationPlan,
  MarketingGradePass,
  MarketingRoughCut,
  MarketingSoundPass,
  MarketingTrendWatch,
  marketingAsksForWords,
  marketingCutLength,
} from "../src";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const ok = (schema: { safeParse(v: unknown): { success: boolean } },
  id: string) => expect(schema.safeParse(loadFixture(id)).success)
  .toBe(true);
const at = (schema: { safeParse(v: unknown): { success: boolean;
  error?: any } }, id: string, p: string, v: unknown) =>
  firstIssuePath(schema, withPath(loadFixture(id), p, v));

describe("the six new documents accept their fixture", () => {
  it.each([
    [MarketingGenerationPlan, "generation-plan"],
    [MarketingRoughCut, "rough-cut"],
    [MarketingGradePass, "grade-pass"],
    [MarketingSoundPass, "sound-pass"],
    [MarketingCompositePass, "composite-pass"],
    [MarketingTrendWatch, "trend-watch"],
  ] as const)("%s", (schema, id) => ok(schema, id));
});

describe("generation-plan", () => {
  const G = MarketingGenerationPlan;
  const id = "generation-plan";
  it("gives a film from a still three shots and a total", () => {
    const b = loadFixture(id).body;
    expect(b.assets.filter((a: any) => a.kind === "film-from-still"))
      .toHaveLength(3);
    expect(b.total.total).toBe(1290000);
  });
  it.each([
    ["a kind outside the list", "body.assets.0.kind", "film"],
    ["an attempt count of three", "body.assets.0.attempts", 3],
    ["an estimate that is a decimal", "body.assets.0.estimate", 1.5],
    ["an asset id with capitals", "body.assets.0.id", "Steam Plate"],
    ["no settings", "body.assets.0.settings", []],
  ])("rejects %s, at its path", (_n, p, v) => {
    expect(at(G, id, p, v)).toBe(p);
  });
  it.each([
    ["fewer than three checks", "body.assets.0.accept", ["a", "b"]],
  ])("takes %s: no limit (4za)", (_n, p, v) => {
    expect(at(G, id, p, v)).toBe("");
  });
  it("rejects a total that is not the sum of the estimates", () => {
    const p = "body.total.total";
    expect(at(G, id, p, 5)).toBe(p);
  });
  it("rejects a film from a still that names no still", () => {
    const p = "body.assets.3.after";
    expect(at(G, id, p, [])).toBe(p);
    expect(at(G, id, p, ["music-bed"])).toBe(`${p}.0`);
  });
  it("rejects an asset that follows one made later", () => {
    const p = "body.assets.0.after.0";
    expect(at(G, id, p, ["cup-motion"])).toBe(p);
  });
  it("rejects a film that does not say its seconds", () => {
    const p = "body.assets.3.settings";
    expect(at(G, id, p, [{ key: "shape", value: "9:16" }])).toBe(p);
  });
  it("rejects a setting given twice", () => {
    const p = "body.assets.0.settings";
    const twice = [{ key: "seed", value: "1" }, { key: "seed", value: "2" }];
    expect(at(G, id, p, twice)).toBe(p);
  });
  it("rejects an asset declared twice", () => {
    const p = "body.assets.1.id";
    expect(at(G, id, p, "steam-plate")).toBe(p);
  });
  it("rejects a picture or film prompt that asks for words", () => {
    const p = "body.assets.0.promptData";
    for (const bad of [
      "A cup with a sign that reads \"Fresh today\" behind it.",
      "A banner with text on the screen about the roast.",
      "Add the slogan above the cup.",
      "A cup next to a sign مرحبا",
    ]) expect(at(G, id, p, bad)).toBe(p);
  });
  it("lets a voice say words: the words are spoken, not shown", () => {
    const p = "body.assets.7.promptData";
    expect(at(G, id, p, "Say the line \"fresh today\" in a warm voice."))
      .toBe("");
  });
  it("is built from the production plan", () => {
    const refs = loadFixture(id).envelope.builtFrom
      .filter((r: any) => r.artifact !== "production-plan");
    expect(firstIssuePath(G, withPath(loadFixture(id),
      "envelope.builtFrom", refs))).toBe("envelope.builtFrom");
  });
  it("tells words on screen from a plain description", () => {
    expect(marketingAsksForWords("A cup on a counter, steam rising."))
      .toBe(false);
    expect(marketingAsksForWords("Text on screen says hello")).toBe(true);
  });
});

describe("rough-cut", () => {
  const R = MarketingRoughCut;
  const id = "rough-cut";
  it("measures the cut by its shots", () => {
    expect(marketingCutLength(loadFixture(id).body.shots)).toBe(22);
  });
  it("rejects a length that is not the sum of the shots", () => {
    const p = "body.lengthSeconds";
    expect(at(R, id, p, 30)).toBe(p);
  });
  it("rejects a shot that ends before it starts", () => {
    const p = "body.shots.0.out";
    expect(at(R, id, p, -1)).toBe(p);
    expect(firstIssuePath(R, withPath(loadFixture(id), "body.shots.0.in",
      9))).toBe("body.shots.0.out");
  });
  it("rejects a shot cut twice", () => {
    const p = "body.shots.1.id";
    expect(at(R, id, p, "s1")).toBe(p);
  });
  it("rejects a structure with no beats", () => {
    const p = "body.structure.beats";
    expect(at(R, id, p, [])).toBe(p);
  });
});

describe("grade-pass, sound-pass and composite-pass", () => {
  it("reject a shot graded twice", () => {
    const p = "body.perShot.1.shot";
    expect(at(MarketingGradePass, "grade-pass", p, "s1")).toBe(p);
  });
  it("rejects a mix far from the platform's target", () => {
    const p = "body.mix.measuredLufs";
    expect(at(MarketingSoundPass, "sound-pass", p, -20)).toBe(p);
    expect(at(MarketingSoundPass, "sound-pass", p, -14.9)).toBe("");
  });
  it("rejects a sound pass with no stems and no voice", () => {
    expect(at(MarketingSoundPass, "sound-pass", "body.stems", []))
      .toBe("body.stems");
    expect(at(MarketingSoundPass, "sound-pass", "body.voice", []))
      .toBe("body.voice");
  });
  it("reject a shot composited twice", () => {
    const b = loadFixture("composite-pass").body.shots[0];
    const p = "body.shots.1.shot";
    expect(at(MarketingCompositePass, "composite-pass", "body.shots",
      [b, b])).toBe(p);
  });
  it.each([
    [MarketingGradePass, "grade-pass"],
    [MarketingSoundPass, "sound-pass"],
    [MarketingCompositePass, "composite-pass"],
  ] as const)("%s are built from the rough cut", (schema, id) => {
    expect(firstIssuePath(schema, withPath(loadFixture(id),
      "envelope.builtFrom", []))).toBe("envelope.builtFrom");
  });
  it("have no signer: a signature is refused", () => {
    const d = withPath(loadFixture("grade-pass"), "envelope.signOff",
      { by: "creative-director", date: "2027-02-12" });
    expect(firstIssuePath(MarketingGradePass, d)).toBe("envelope.signOff");
  });
});

describe("trend-watch", () => {
  const T = MarketingTrendWatch;
  const id = "trend-watch";
  it("rejects a window longer than a week", () => {
    const p = "body.window.to";
    expect(at(T, id, p, "2027-03-01")).toBe(p);
  });
  it("rejects a moment beyond the next 30 days", () => {
    const p = "body.moments.1.date";
    expect(at(T, id, p, "2027-06-01")).toBe(p);
  });
  it("rejects a trend first seen after the window", () => {
    const p = "body.rising.0.firstSeen";
    expect(at(T, id, p, "2027-03-01")).toBe(p);
  });
  it("rejects a slot idea that promises a result", () => {
    const p = "body.slots.0.idea";
    expect(at(T, id, p, "This will double the reach of the page."))
      .toBe(p);
  });
  it("rejects a kind outside the list", () => {
    const p = "body.rising.0.kind";
    expect(at(T, id, p, "mood")).toBe(p);
  });
  it("is built from the research dossier", () => {
    expect(at(T, id, "envelope.builtFrom", [])).toBe("envelope.builtFrom");
  });
  it("is made by the social media manager, signed by the account manager",
    () => {
    expect(at(T, id, "envelope.author", "marketing-analyst"))
      .toBe("envelope.author");
    expect(at(T, id, "envelope.signOff.by", "creative-director"))
      .toBe("envelope.signOff.by");
  });
});
