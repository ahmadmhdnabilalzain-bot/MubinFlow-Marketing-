// The rule table: free checks, no provider is called.
import { describe, expect, it } from "vitest";
import { checkRules } from "../src/rules-check";
import { RULES_TABLE } from "../src/rules-data";

const why = (q: Parameters<typeof checkRules>[0]) => {
  const v = checkRules(q);
  return v.ok ? [] : v.breaks.map((x) => x.rule);
};

describe("rule table", () => {
  it("gives every mode a source", () => {
    for (const m of RULES_TABLE) {
      for (const r of Object.values(m.modes)) {
        expect(r.source.length).toBeGreaterThan(10);
      }
    }
  });
  it("passes a clean text-to-video request", () => {
    expect(checkRules({ model: "seedance_2_5", mode: "t2v",
      fields: { duration: 8, ratio: "16:9" } }).ok).toBe(true);
  });
  it("refuses media on t2v", () => {
    expect(why({ model: "seedance_2_5", mode: "t2v",
      media: { images: 1 } })).toContain("images-count");
  });
  it("refuses duration and ratio on an edit", () => {
    expect(why({ model: "seedance_2_5", mode: "video_edit",
      media: { videos: 1 }, fields: { duration: 5, ratio: "9:16" } }))
      .toEqual(["locked-duration", "locked-ratio"]);
  });
  it("needs extension_mode only in extension", () => {
    const m = { videos: 1 };
    expect(why({ model: "seedance_2_5", mode: "video_extension",
      media: m })).toEqual(["extension-mode-needed"]);
    expect(why({ model: "seedance_2_5", mode: "omni_reference",
      fields: { extensionMode: "forward" } }))
      .toEqual(["extension-mode-only"]);
  });
  it("refuses frames of different ratios", () => {
    expect(why({ model: "seedance_2_5", mode: "omni_reference", media: {
      start: true, end: true, startRatio: "16:9", endRatio: "9:16" } }))
      .toEqual(["frame-ratio"]);
  });
  it("caps images plus frames", () => {
    expect(why({ model: "seedance_2_5", mode: "omni_reference",
      media: { images: 29, start: true, end: true } }))
      .toEqual(["images-with-frames"]);
  });
  it("never sends frames with references on Wan", () => {
    expect(why({ model: "wan_3_0", mode: "default",
      media: { start: true, images: 2 } }))
      .toEqual(["never-frames-with-images"]);
  });
  it("never sends an audio reference with the audio flag", () => {
    expect(why({ model: "seedance_2_0", mode: "default",
      media: { audios: 1 }, fields: { audio: true } }))
      .toEqual(["never-audios-with-audio-flag"]);
  });
  it("holds Veo to its closed set and one start frame", () => {
    expect(why({ model: "veo3_1", mode: "default",
      media: { end: true }, fields: { duration: 5, ratio: "1:1" } }))
      .toEqual(["frames", "duration", "ratio"]);
  });
  it("refuses an unknown model and an unknown mode", () => {
    expect(why({ model: "nope", mode: "x" })).toEqual(["model-known"]);
    expect(why({ model: "veo3_1", mode: "x" })).toEqual(["mode-known"]);
  });
  it("names the source on each refusal", () => {
    const v = checkRules({ model: "seedance_2_5", mode: "t2v",
      media: { videos: 1 } });
    expect(!v.ok && v.breaks[0]?.source).toContain("cookbook-2");
  });
});
