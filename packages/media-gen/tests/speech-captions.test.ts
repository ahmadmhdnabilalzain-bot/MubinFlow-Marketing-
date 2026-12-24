// Speech timing, script fit and captions: all with made-up scripts
// and timed words; nothing is generated or sent.
import { describe, expect, it } from "vitest";
import {
  activeWord, checkReading, spreadWords, stamp, toCues, toSrt, toVtt,
  type TimedWord,
} from "../src/captions";
import { fitScript, syncScenes, totalSeconds } from "../src/speech-fit";
import {
  PACE, calibrate, numberWords, speechSeconds, splitPauses, spokenWords,
  wordBudget,
} from "../src/speech-timing";

describe("spoken words", () => {
  it("reads a figure as the voice does", () => {
    expect(numberWords(2920)).toEqual(["two", "thousand", "nine",
      "hundred", "twenty"]);
    expect(spokenWords("It cost 2,920 dirhams")).toBe(3 + 5);
    expect(spokenWords("up 40% since March")).toBe(1 + 1 + 1 + 1 + 1);
  });
  it("counts spelled letters one each and said acronyms as words", () => {
    expect(spokenWords("the API and the VAT")).toBe(1 + 3 + 1 + 1 + 1);
  });
  it("leaves pause marks out of the words and into the seconds", () => {
    const p = splitPauses("Hello there [pause 1.5s] friend");
    expect(p.pauseSeconds).toBe(1.5);
    expect(spokenWords("Hello there [pause 1.5s] friend")).toBe(3);
  });
  it("gives seconds at a pace and a word budget for a scene", () => {
    expect(speechSeconds("one two three four five", 150)).toBeCloseTo(2);
    expect(wordBudget(15, 1)).toBe(35);
    expect(calibrate(150, 60)).toBe(150);
  });
  it("plans a script for a set length at 2.5 words a second only", () => {
    expect(wordBudget(10)).toBe(25);
    expect(() => wordBudget(10, 0, 170)).toThrow(/2\.5 words a second/);
    expect(() => fitScript([{ id: "a", seconds: 4, text: "hi" }], 180))
      .toThrow(/2\.5 words a second/);
    expect(Object.keys(PACE)).toEqual(["slow", "standard"]);
  });
});

describe("fit and sync", () => {
  const scenes = [
    { id: "a", seconds: 6, text: "word ".repeat(20) },
    { id: "b", seconds: 4, text: "word ".repeat(3) },
    { id: "c", seconds: 4, text: "" },
  ];
  it("says which scenes are long, short or fit", () => {
    const f = fitScript(scenes);
    expect(f.map((x) => x.status)).toEqual(["long", "short", "fits"]);
    expect(f[0]!.over).toBe(5);
  });
  it("sets scene length from the measured voice", () => {
    const s = syncScenes(scenes, { a: 7.2, b: 3 });
    expect(s.map((x) => x.now)).toEqual([9, 4, 4]);
    expect(s.map((x) => x.changed)).toEqual([true, false, false]);
    expect(totalSeconds(scenes, 1)).toBe(16);
  });
});

const W = (text: string, start: number, end: number): TimedWord =>
  ({ text, start, end });

describe("captions", () => {
  const words = [W("Fresh", 0, 0.4), W("bread", 0.4, 0.9),
    W("every", 1, 1.3), W("morning.", 1.3, 1.9),
    W("Come", 2.5, 2.8), W("in.", 2.8, 3.2)];
  it("breaks cues at a sentence end and never inside a word", () => {
    const c = toCues(words);
    expect(c.map((x) => x.text)).toEqual(["Fresh bread every morning.",
      "Come in."]);
  });
  it("splits a cue that is too long for its lines", () => {
    const many = Array.from({ length: 30 }, (_, i) =>
      W("word", i * 0.3, i * 0.3 + 0.25));
    const c = toCues(many, { maxChars: 20, maxLines: 1 });
    expect(c.length).toBeGreaterThan(5);
    expect(c.every((x) => x.text.length <= 20)).toBe(true);
  });
  it("writes SRT and VTT stamps", () => {
    expect(stamp(3661.5, ",")).toBe("01:01:01,500");
    const c = toCues(words);
    expect(toSrt(c)).toContain("1\n00:00:00,000 --> 00:00:01,900\n");
    expect(toVtt(c).startsWith("WEBVTT\n\n00:00:00.000 --> ")).toBe(true);
  });
  it("checks reading speed, time on screen and overlap", () => {
    const bad = [{ start: 0, end: 0.5, text: "x".repeat(40) },
      { start: 0.4, end: 3, text: "ok" }];
    const codes = checkReading(bad).map((i) => i.code);
    expect(codes).toEqual(["too-fast", "too-short", "overlap"]);
    expect(checkReading(toCues(words))).toEqual([]);
  });
  it("finds the word being said, and spreads words over audio", () => {
    expect(activeWord(words, 1.4)).toBe(3);
    expect(activeWord(words, -1)).toBe(-1);
    const s = spreadWords("one three", 0, 9);
    expect(s[0]!.end).toBeCloseTo(s[1]!.start);
    expect(s[1]!.end).toBeCloseTo(9);
    expect(s[1]!.end - s[1]!.start).toBeGreaterThan(s[0]!.end);
  });
  it("cuts Arabic text like any other and keeps it whole", () => {
    const ar = [W("خبز", 0, 0.5), W("طازج", 0.5, 1), W("يوميا.", 1, 1.6)];
    expect(toCues(ar)[0]!.text).toBe("خبز طازج يوميا.");
  });
});
