// The rule table: free checks, no provider is called.
import { describe, expect, it } from "vitest";
import { checkRules } from "../src/rules-check";
import { RULES_TABLE } from "../src/rules-data";
import { genModelIds } from "../src";

const why = (q: Parameters<typeof checkRules>[0]) => {
  const v = checkRules(q);
  return v.ok ? [] : v.breaks.map((x) => x.rule);
};

describe("rule table", () => {
  it("holds the allowed video models and no other", () => {
    expect(RULES_TABLE.map((m) => m.id).sort())
      .toEqual(genModelIds("video").sort());
  });
  it("gives every mode a source", () => {
    for (const m of RULES_TABLE) {
      for (const r of Object.values(m.modes)) {
        expect(r.source.length).toBeGreaterThan(10);
      }
    }
  });
  it("passes a clean muse request and a clean happy wan one", () => {
    expect(checkRules({ model: "muse_video_2_0", mode: "generate",
      fields: { duration: 8, ratio: "9:16", resolution: "720p" } }).ok)
      .toBe(true);
    expect(checkRules({ model: "happy_wan", mode: "t2v",
      fields: { duration: 45, ratio: "auto", resolution: "1080p" } }).ok)
      .toBe(true);
  });
  it("holds muse to 4 to 30 s, 720p and no frame", () => {
    expect(why({ model: "muse_video_2_0", mode: "generate",
      media: { start: true }, fields: { duration: 31, resolution: "1080p" }
    })).toEqual(["frames", "duration", "resolution"]);
    expect(why({ model: "muse_video_2_0", mode: "generate",
      fields: { duration: 3 } })).toEqual(["duration"]);
  });
  it("refuses media on happy wan text to video", () => {
    expect(why({ model: "happy_wan", mode: "t2v",
      media: { images: 1 } })).toContain("images-count");
  });
  it("refuses duration on a happy wan edit", () => {
    expect(why({ model: "happy_wan", mode: "video_edit",
      media: { videos: 1 }, fields: { duration: 5 } }))
      .toEqual(["locked-duration"]);
  });
  it("refuses frames of different ratios", () => {
    expect(why({ model: "happy_wan", mode: "i2v", media: {
      start: true, end: true, startRatio: "16:9", endRatio: "9:16" } }))
      .toEqual(["frame-ratio"]);
  });
  it("never sends frames with references on happy wan", () => {
    expect(why({ model: "happy_wan", mode: "i2v",
      media: { start: true, images: 2 } }))
      .toEqual(["never-frames-with-images"]);
    expect(why({ model: "happy_wan", mode: "omni_reference",
      media: { start: true, images: 2 } })).toEqual(["frames"]);
  });
  it("caps the references: 50 pictures, 20 on muse", () => {
    expect(why({ model: "happy_wan", mode: "omni_reference",
      media: { images: 51 } })).toEqual(["images-count"]);
    expect(why({ model: "muse_video_2_0", mode: "generate",
      media: { images: 21 } })).toEqual(["images-count"]);
  });
  it("refuses an unknown model and an unknown mode", () => {
    expect(why({ model: "nope", mode: "x" })).toEqual(["model-known"]);
    expect(why({ model: "seedance_2_5", mode: "t2v" }))
      .toEqual(["model-known"]);
    expect(why({ model: "happy_wan", mode: "x" })).toEqual(["mode-known"]);
  });
  it("names the source on each refusal", () => {
    const v = checkRules({ model: "happy_wan", mode: "t2v",
      media: { videos: 1 } });
    expect(!v.ok && v.breaks[0]?.source).toContain("models_get");
  });
});
