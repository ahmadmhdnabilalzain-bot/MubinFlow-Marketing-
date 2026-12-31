import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  CaptionsError, SpeechSpans, WordList, speechSpans,
  transcribe, wordErrorRate, 
} from "../src";

const file = (n: string) =>
  fileURLToPath(new URL(`./fixtures/${n}`, import.meta.url));
const load = (n: string) => WordList.parse(JSON.parse(
  readFileSync(file(n), "utf8")));
const en = load("words-en.json");
const ar = load("words-ar.json");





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
