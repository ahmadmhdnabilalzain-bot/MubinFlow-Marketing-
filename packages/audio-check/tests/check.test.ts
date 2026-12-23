import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { align, checkAudio, judgeLoudness, measureLoudness, normalise,
  parseEbur128, weightsPresent, whisper, type Transcriber } from "../src";

const rec = (words: string[]): Transcriber => ({ async transcribe() {
  return { text: words.join(" "), words: words.map((w, i) => ({
    word: w, start: i * 0.5, end: i * 0.5 + 0.4 })) };
} });

describe("normalise", () => {
  it("folds Arabic letter forms and marks", () => {
    expect(normalise("أَهْلاً بِكُمْ في الإمارات", "ar"))
      .toEqual(normalise("اهلا بكم في الامارات", "ar"));
  });
  it("reads digits of every script as one", () => {
    expect(normalise("٢٥ درهم", "ar")).toEqual(["25", "درهم"]);
  });
  it("turns English number words into digits", () => {
    expect(normalise("Only twenty-five dirhams", "en"))
      .toEqual(["only", "25", "dirhams"]);
    expect(normalise("one hundred and five", "en")).toEqual(["105"]);
  });
  it("turns Arabic number words into digits", () => {
    expect(normalise("خمسة وعشرون", "ar")).toEqual(["25"]);
  });
  it("drops punctuation and case", () => {
    expect(normalise("Hello, World!", "en")).toEqual(["hello", "world"]);
  });
});

describe("align", () => {
  const heard = (w: string[]) => w.map((word, i) => (
    { word, start: i, end: i + 0.5 }));
  it("is clean on equal words", () => {
    expect(align(["a", "b"], heard(["a", "b"])).diffs).toEqual([]);
  });
  it("reports missing, extra and changed words with times", () => {
    const r = align(["open", "today", "at", "nine"],
      heard(["open", "at", "ten", "sharp"]));
    const kinds = r.diffs.map((d) => d.kind).sort();
    expect(kinds).toEqual(["changed", "extra", "missing"]);
    const ch = r.diffs.find((d) => d.kind === "changed");
    expect(ch).toMatchObject({ expected: "nine", heard: "ten" });
  });
});

describe("read-back verdicts", () => {
  const base = { file: "x.wav", lang: "en" as const };
  const script = "Fresh bread baked every morning in Dubai";
  it("passes a faithful reading", async () => {
    const r = await checkAudio({ ...base, script },
      { transcriber: rec(normalise(script, "en")) });
    expect(r.verdict).toBe("passed");
  });
  it("fails a changed reading", async () => {
    const r = await checkAudio({ ...base, script }, { transcriber:
      rec(["stale", "cake", "sold", "every", "night", "in", "Abu"]) });
    expect(r.verdict).toBe("failed");
  });
  it("is unsure when one word differs in a short line", async () => {
    const r = await checkAudio({ ...base, script }, { transcriber:
      rec(["fresh", "bread", "baked", "every", "morning", "in", "dubai",
        "today"]) });
    expect(r.readBack.verdict).toBe("unsure");
  });
  it("is unsure without a transcript", async () => {
    const t: Transcriber = { async transcribe() { throw new Error("no"); } };
    const r = await checkAudio({ ...base, script }, { transcriber: t });
    expect(r.verdict).toBe("unsure");
  });
  it("lets a loudness failure fail the whole", async () => {
    const r = await checkAudio({ ...base, script, target: {
      targetLufs: -16, maxTruePeakDb: -1 } }, {
      transcriber: rec(normalise(script, "en")),
      measure: async () => ({ lufs: -9, truePeakDb: 0, rangeLu: 1 }) });
    expect(r.verdict).toBe("failed");
    expect(r.loudness?.reasons).toHaveLength(2);
  });
});

describe("loudness", () => {
  it("parses the ebur128 summary", () => {
    const log = "Summary:\n  Integrated loudness:\n    I:         -23.0 "
      + "LUFS\n  Loudness range:\n    LRA:         0.0 LU\n  True peak:"
      + "\n    Peak:       -6.0 dBFS\n";
    expect(parseEbur128(log)).toEqual({ lufs: -23, truePeakDb: -6,
      rangeLu: 0 });
  });
  it("judges against the target", () => {
    const t = { targetLufs: -23, maxTruePeakDb: -1 };
    expect(judgeLoudness({ lufs: -23.4, truePeakDb: -3, rangeLu: 0 }, t)
      .passed).toBe(true);
    expect(judgeLoudness({ lufs: -30, truePeakDb: -3, rangeLu: 0 }, t)
      .passed).toBe(false);
  });
  it("measures a generated tone", async () => {
    const f = join(mkdtempSync(join(tmpdir(), "ac-")), "tone.wav");
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
      "sine=frequency=1000:duration=5:sample_rate=48000", "-af",
      "volume=-2dB", f]);
    const m = await measureLoudness(f);
    // a -20 dBFS peak sine measures about -23 LUFS
    expect(m.lufs).toBeGreaterThan(-24.5);
    expect(m.lufs).toBeLessThan(-21.5);
    expect(m.truePeakDb).toBeGreaterThan(-21);
    expect(m.truePeakDb).toBeLessThan(-19);
  });
});

describe.skipIf(!weightsPresent())("whisper read-back", () => {
  const sample = process.env.AUDIO_CHECK_SAMPLE;
  it.skipIf(!sample)("transcribes a spoken file", async () => {
    const f = sample!;
    const t = await whisper().transcribe(f, "en");
    expect(t.text.length).toBeGreaterThan(0);
  });
});
