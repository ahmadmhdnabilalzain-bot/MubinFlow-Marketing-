// Captions from words: timing, breaks, Arabic, files and the check.
import { describe, expect, it } from "vitest";
import {
  assertCaptions, buildCues, burnInPlan, captionLimits, checkCues,
  directionOf, LIMITS_WIDE, readLength, splitLines, stamp, toSrt, toVtt,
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
  it("makes a caption that passes its own check", () => {
    const cues = buildCues(say("Our shop opens at nine. Come and see us "
      + "today for fresh bread and sweet treats."), "en", EN);
    expect(checkCues(cues, EN)).toEqual({ ok: true });
  });
});

describe("the reading speed check", () => {
  const cue = (text: string, secs: number) => ({ index: 1, start: 0,
    end: secs, lines: [text], direction: "ltr" as const,
    words: say(text) });
  it("refuses a caption faster than the speed set", () => {
    const r = checkCues([cue("x".repeat(40), 1.5)], EN);
    expect(r).toMatchObject({ ok: false });
    if (!r.ok) expect(r.breaches[0]!.rule).toBe("reading-speed");
  });
  it("lets a caption at the speed through", () => {
    expect(checkCues([cue("x".repeat(40), 2)], EN)).toEqual({ ok: true });
  });
  it("refuses a caption that is too short, too long or overlaps", () => {
    const cues = [cue("hi", 0.3), { ...cue("hello", 9), index: 2 },
      { ...cue("again", 2), index: 3, start: 4, end: 6 }];
    const r = checkCues(cues, EN);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      const rules = r.breaches.map((b) => b.rule);
      expect(rules).toEqual(expect.arrayContaining(
        ["too-short", "too-long", "overlap"]));
    }
  });
  it("refuses a line over the length and too many lines", () => {
    const c = { ...cue("x", 3), lines: ["y".repeat(50), "b", "c"] };
    const r = checkCues([c], EN);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.breaches.map((b) => b.rule)).toEqual(
      expect.arrayContaining(["line-length", "lines"]));
  });
  it("throws with every breach named when asserted", () => {
    expect(() => assertCaptions([cue("x".repeat(60), 1)], EN))
      .toThrow(/reading-speed/);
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
  it("wraps each line in a right to left embedding in both files", () => {
    const cues = buildCues(say("أهلا بكم.", 1, 0.3), "ar", AR);
    const srt = toSrt(cues), vtt = toVtt(cues);
    expect(srt).toContain("‫أهلا بكم.‬");
    expect(vtt).toContain("‫أهلا بكم.‬");
  });
});

describe("the files", () => {
  const cues = buildCues([...say("Fresh bread & <butter>.", 3661.5, 0.5),
    ...say("Open daily.", 3664, 0.5)], "en", EN);
  it("writes SRT with commas, numbers and blank lines", () => {
    const srt = toSrt(cues);
    expect(srt.startsWith("1\n01:01:01,500 --> ")).toBe(true);
    expect(srt).toContain("\n\n2\n");
    expect(srt).toContain("Fresh bread & <butter>.");
    expect(srt.endsWith("\n")).toBe(true);
  });
  it("writes VTT with a header, dots and escaped marks", () => {
    const vtt = toVtt(cues);
    expect(vtt.startsWith("WEBVTT\n\n1\n01:01:01.500 --> ")).toBe(true);
    expect(vtt).toContain("Fresh bread &amp; &lt;butter&gt;.");
    expect(vtt).not.toContain(",500");
  });
  it("rounds times to the millisecond and never goes below zero", () => {
    expect(stamp(1.2345, ",")).toBe("00:00:01,235");
    expect(stamp(59.9996, ".")).toBe("00:01:00.000");
    expect(stamp(-1, ",")).toBe("00:00:00,000");
  });
  it("keeps a '-->' in the text from breaking an SRT cue", () => {
    const c = buildCues(say("a --> b", 0, 0.4), "en", EN);
    expect(toSrt(c)).not.toMatch(/\n[^\n]*a -->/);
  });
});

describe("the burnt-in plan", () => {
  it("gives lines, frames, direction and word times", () => {
    const cues = buildCues(say("Open daily.", 2, 0.5), "en", EN);
    const plan = burnInPlan(cues, 30, EN);
    expect(plan).toMatchObject({ fps: 30, maxCharsPerLine: 42,
      maxLines: 2 });
    const item = plan.items[0]!;
    expect(item.startFrame).toBe(60);
    expect(item.endFrame).toBeGreaterThan(item.startFrame);
    expect(item.lines).toEqual(["Open daily."]);
    expect(item.words.map((w) => w.text)).toEqual(["Open", "daily."]);
    expect(item.align).toBe("center");
  });
  it("shows a caption at least one frame and refuses a bad rate", () => {
    const c = [{ index: 1, start: 1, end: 1.001, lines: ["x"],
      direction: "ltr" as const, words: say("x", 1) }];
    const i = burnInPlan(c, 24, EN).items[0]!;
    expect(i.endFrame - i.startFrame).toBe(1);
    expect(() => burnInPlan(c, 0, EN)).toThrow();
  });
});
