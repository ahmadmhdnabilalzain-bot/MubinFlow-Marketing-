import { describe, expect, it } from "vitest";
import { beatFrame, beatReport, cutOffsets } from "../src/beat-check";
import { captionClips, checkCaptions, runsOf } from "../src/captions";

const W = (text: string, start: number, end: number, lang: "en" | "ar" =
  "en") => ({ text, lang, start, end });

describe("captions from word timings", () => {
  const words = [W("Slow", 3.3, 3.7), W("coffee", 3.8, 4.2),
    W("نحمص", 13.3, 13.7, "ar"), W("كل", 13.8, 14.2, "ar")];

  it("splits a run when the language changes", () => {
    expect(runsOf(words, 1.5).map((r) => r.length)).toEqual([2, 2]);
  });

  it("counts frames from the start of each clip", () => {
    const [en] = captionClips(words, { fps: 30 });
    expect(en?.from).toBe(Math.round(3.3 * 30) - 6);
    expect(en?.props.words[0]?.from).toBe(6);
    expect((en?.props.words[1]?.to ?? 0) + (en?.from ?? 0))
      .toBe(Math.round(4.2 * 30));
    expect(en?.to).toBeGreaterThan((en?.props.words[1]?.to ?? 0));
  });

  it("starts a new clip after a long silence in one language", () => {
    const w = [W("a", 1, 1.4), W("b", 5, 5.4)];
    expect(captionClips(w, { fps: 30 })).toHaveLength(2);
  });

  it("finds no fault in clean captions", () => {
    expect(checkCaptions(captionClips(words, { fps: 30 }), 30)).toEqual([]);
  });

  it("refuses a word under 0.15 s and words out of order", () => {
    const bad = captionClips([W("a", 1, 1.02), W("b", 0.5, 0.9)],
      { fps: 30 });
    const found = checkCaptions(bad, 30).join(" ");
    expect(found).toContain("lasts under 0.15 s");
    expect(found).toContain("starts before");
  });
});

describe("cuts against the beat grid", () => {
  const s = { bpm: 120, fps: 30 };
  it("puts beats 15 frames apart at 120 a minute", () => {
    expect([0, 1, 12, 24].map((n) => beatFrame(n, s)))
      .toEqual([0, 15, 180, 360]);
  });
  it("measures the miss in milliseconds", () => {
    expect(cutOffsets([180, 181, 359], s).map((c) => c.ms))
      .toEqual([0, 33, -33]);
  });
  it("passes at nine in ten within 40 ms and fails below", () => {
    const on = Array.from({ length: 9 }, (_, i) => (i + 1) * 15);
    expect(beatReport([...on, 22], s).pass).toBe(true);
    expect(beatReport([...on.slice(0, 7), 22, 37, 52], s).pass).toBe(false);
    expect(beatReport([], s).pass).toBe(false);
  });
  it("lets the grid start late", () => {
    expect(beatFrame(2, { ...s, offsetFrames: 5 })).toBe(35);
    expect(cutOffsets([35], { ...s, offsetFrames: 5 })[0]?.ms).toBe(0);
  });
});
