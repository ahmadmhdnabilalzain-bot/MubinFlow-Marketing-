// Captions from words: timing, breaks, Arabic, files and the check.
import { describe, expect, it } from "vitest";
import {
  buildCues, captionLimits, 
  directionOf, LIMITS_WIDE, readLength, splitLines, 
  type CaptionWord,
} from "../src/index";

/** Words spoken one after another, `each` seconds apiece. */
function say(text: string, from = 0, each = 0.4, speaker?: string):
CaptionWord[] {
  return text.split(" ").map((t, i) => ({ text: t,
    start: from + i * each, end: from + i * each + each - 0.05,
    ...(speaker ? { speaker } : {}) }));
}
const EN = LIMITS_WIDE.en, AR = LIMITS_WIDE.ar;

describe("breaking into captions", () => {
  it("ends a caption at a sentence end", () => {
    const cues = buildCues(say("Fresh bread daily. Baked at dawn."),
      "en", EN);
    expect(cues.map((c) => c.lines.join("|"))).toEqual(
      ["Fresh bread daily.", "Baked at dawn."]);
    expect(cues.map((c) => c.index)).toEqual([1, 2]);
  });
  it("splits a long sentence in two lines, the second longer", () => {
    const text = "Our sourdough is baked every morning in the old oven";
    const [cue] = buildCues(say(text, 0, 0.35), "en", EN);
    expect(cue!.lines).toHaveLength(2);
    expect(cue!.lines.every((s) => readLength(s) <= 42)).toBe(true);
    expect(readLength(cue!.lines[1]!)).toBeGreaterThanOrEqual(
      readLength(cue!.lines[0]!) - 3);
    expect(cue!.lines.join(" ")).toBe(text);
  });
  it("never leaves one word alone on the second line", () => {
    const l = splitLines("a very long first part of the line that goes "
      + "on and on ok", EN)!;
    expect(l[1]!.split(" ").length).toBeGreaterThan(1);
  });
  it("breaks at a long pause and at a change of speaker", () => {
    const w = [...say("hello there", 0), ...say("good morning", 5)];
    expect(buildCues(w, "en", EN)).toHaveLength(2);
    const s = [...say("hello there", 0, 0.4, "a"),
      ...say("good morning", 0.9, 0.4, "b")];
    expect(buildCues(s, "en", EN)).toHaveLength(2);
  });
  it("splits when the reading speed would be passed", () => {
    // 12 long words in 1.2 seconds is far past 20 characters a second
    const fast = say("extraordinary ".repeat(12).trim(), 0, 0.1);
    const cues = buildCues(fast, "en", EN);
    expect(cues.length).toBeGreaterThan(1);
  });
  it("shows a short caption for at least its least time", () => {
    const [c] = buildCues(say("Hi.", 1, 0.2), "en", EN);
    expect(c!.end - c!.start).toBeGreaterThanOrEqual(EN.minSeconds - 1e-9);
  });
  it("keeps the gap before the next caption", () => {
    const cues = buildCues([...say("Hi.", 1, 0.2), ...say("Yes.", 1.3, 0.2)],
      "en", EN);
    expect(cues[1]!.start - cues[0]!.end).toBeGreaterThanOrEqual(
      EN.gapSeconds - 1e-9);
  });
});


describe("limits by platform", () => {
  it("gives upright placements the narrower line", () => {
    expect(captionLimits("tiktok", "en").charsPerLine).toBe(32);
    expect(captionLimits("youtube", "en").charsPerLine).toBe(42);
    expect(captionLimits("instagram", "ar").basis.status).toBe("product");
    expect(captionLimits("youtube", "ar").basis.status).toBe("published");
  });
});

describe("Arabic", () => {
  const text = "مرحبا بكم في مخبزنا حيث نخبز الخبز الطازج كل صباح";
  it("reads as right to left and keeps words in order", () => {
    const cues = buildCues(say(text, 0, 0.3), "ar", AR);
    expect(cues[0]!.direction).toBe("rtl");
    expect(cues.map((c) => c.lines.join(" ")).join(" ")).toBe(text);
    expect(cues.every((c) => c.lines.every((s) =>
      readLength(s) <= 42))).toBe(true);
  });
  it("does not count vowel marks or direction marks as characters", () => {
    expect(readLength("مَرْحَبًا")).toBe(readLength("مرحبا"));
    expect(readLength("‏مرحبا‏")).toBe(5);
  });
  it("is left to right for a Latin line, even in Arabic captions", () => {
    expect(directionOf("MubinFlow", "ar")).toBe("ltr");
    expect(directionOf("مرحبا MubinFlow", "ar")).toBe("rtl");
    expect(directionOf("مرحبا", "en")).toBe("ltr");
  });
});


