import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  CaptionsError, SpeechSpans, WordList, planCuts, speechSpans,
  toSrt, toVtt, transcribe, wordErrorRate, wordsToCues,
} from "../src";

const file = (n: string) =>
  fileURLToPath(new URL(`./fixtures/${n}`, import.meta.url));
const load = (n: string) => WordList.parse(JSON.parse(
  readFileSync(file(n), "utf8")));
const en = load("words-en.json");
const ar = load("words-ar.json");

function strictlyForwards(cues: { start: number; end: number }[]) {
  let prev = 0;
  for (const c of cues) {
    expect(c.end).toBeGreaterThan(c.start);
    expect(c.start).toBeGreaterThanOrEqual(prev);
    prev = c.end;
  }
}

describe("cues", () => {
  it("breaks at a sentence end and at a long pause", () => {
    const cues = wordsToCues(en.words, { language: "en" });
    expect(cues.map((c) => c.text)).toEqual([
      "Our new menu starts Friday.", "Come early, bring friends."]);
    strictlyForwards(cues);
  });

  it("keeps Arabic words whole and in the order spoken", () => {
    const cues = wordsToCues(ar.words, { language: "ar", maxChars: 20 });
    expect(cues.length).toBeGreaterThan(1);
    expect(cues.map((c) => c.text).join(" ")).toBe(
      ar.words.map((w) => w.text).join(" "));
    strictlyForwards(cues);
  });

  it("never lets a held cue run into the next", () => {
    const tight = [
      { text: "a.", start: 0, end: 0.2 }, { text: "b.", start: 0.3, end: 0.5 },
    ];
    const cues = wordsToCues(tight, { minSeconds: 1 });
    expect(cues[0]!.end).toBeLessThanOrEqual(cues[1]!.start);
  });
});

describe("formats", () => {
  const cues = wordsToCues(en.words);
  it("writes SRT with comma times", () => {
    expect(toSrt(cues).startsWith(
      "1\n00:00:00,500 --> 00:00:02,200\nOur new menu starts Friday.")
    ).toBe(true);
  });
  it("writes WebVTT with a header and dot times", () => {
    const v = toVtt([{ text: "a < b --> c", start: 61.5, end: 62 }]);
    expect(v).toBe("WEBVTT\n\n00:01:01.500 --> 00:01:02.000\n" +
      "a &lt; b → c\n");
  });
  it("keeps Arabic text as it is", () => {
    expect(toSrt(wordsToCues(ar.words))).toContain("القائمة الجديدة");
  });
});

describe("dead air", () => {
  const spans = [{ start: 0.5, end: 2.1 }, { start: 5.0, end: 6.7 }];
  it("cuts the silence and keeps every word whole", () => {
    const plan = planCuts(spans, en.words, en.duration);
    expect(plan.keep).toHaveLength(2);
    for (const w of en.words) {
      const k = plan.keep.find((s) => w.start >= s.start && w.end <= s.end);
      expect(k, w.text).toBeDefined();
    }
    expect(plan.removed).toBeGreaterThan(3);
    expect(plan.kept + plan.removed).toBeCloseTo(en.duration, 2);
  });
  it("keeps a tail after a word the detector cut short", () => {
    const plan = planCuts(spans, en.words, en.duration, { tail: 0.3 });
    expect(plan.keep[0]!.end).toBeCloseTo(2.5, 2);
  });
  it("leaves a short pause alone", () => {
    const plan = planCuts(spans, en.words, en.duration, { minGap: 4 });
    expect(plan.keep).toHaveLength(1);
  });
});

describe("the job wrapper", () => {
  it("reads a recorded answer and checks it", async () => {
    const got = await transcribe("x.wav", "en",
      { recorded: file("words-en.json") });
    expect(got.engine).toBe("faster-whisper");
    expect(got.fallbackReason).toContain("whisperx");
  });
  it("refuses a malformed answer", () => {
    expect(SpeechSpans.safeParse({ version: 1, duration: 3,
      spans: [{ start: 2, end: 1 }] }).success).toBe(false);
  });
  it("reads recorded spans and word error rates", async () => {
    const spansFile = file("spans.json");
    expect((await speechSpans("x.wav", { recorded: spansFile }))
      .spans).toHaveLength(2);
    const wer = await wordErrorRate("a", "b", "en",
      { recorded: file("wer.json") });
    expect(wer.rate).toBe(0.5);
  });
  it("reports a missing file as a clear error", async () => {
    await expect(transcribe("/no/such.wav", "en",
      { python: "python3" })).rejects.toBeInstanceOf(CaptionsError);
  });
});
