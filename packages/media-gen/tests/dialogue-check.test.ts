// The clip's words against the script's (cm-vb-dialogue-shot).
import { describe, expect, it } from "vitest";
import { checkDialogue } from "../src";

const LINE = "These dates have been in my family for generations.";

describe("the clip is read back against the script", () => {
  const say = (text: string, end = 3.4) => ({ async transcribe() {
    const w = text.split(" ");
    return { text, words: w.map((word, i) => ({ word,
      start: i * end / w.length, end: (i + 1) * end / w.length })) };
  } });
  const i = { file: "clip.mp4", script: LINE, lang: "en" as const,
    seconds: 5 };
  it("passes when the clip says the script's words", async () => {
    const r = await checkDialogue(i, say(LINE));
    expect(r.verdict).toBe("passed");
    expect(r.alignment!.diffs).toHaveLength(0);
    expect(r.cutOff).toBe(false);
  });
  it("fails when the clip says other words", async () => {
    const r = await checkDialogue(i, say("Come and taste our fresh "
      + "coffee this morning please"));
    expect(r.verdict).toBe("failed");
    expect(r.alignment!.diffs.length).toBeGreaterThan(3);
  });
  it("fails a line the take cut off", async () => {
    const r = await checkDialogue({ ...i, seconds: 3 }, say(LINE, 4.2));
    expect(r.cutOff).toBe(true);
    expect(r.verdict).toBe("failed");
    expect(r.reason).toContain("after the take");
  });
  it("names a missing word in an almost right line", async () => {
    const r = await checkDialogue(i, say("These dates have been in my "
      + "family for generations"));
    expect(["passed", "unsure"]).toContain(r.verdict);
    const r2 = await checkDialogue({ ...i, script: LINE
      + " Come and taste." }, say(LINE));
    expect(r2.alignment!.diffs.some((d) => d.kind === "missing"))
      .toBe(true);
  });
  it("is unsure, not passed, when there is no transcript", async () => {
    const r = await checkDialogue(i, { async transcribe() {
      throw new Error("no weights"); } });
    expect(r.verdict).toBe("unsure");
    expect(r.reason).toContain("no weights");
  });
  it("ignores pause marks in the script", async () => {
    const r = await checkDialogue({ ...i, script: "These dates [pause "
      + "1s] have been in my family for generations." }, say(LINE));
    expect(r.verdict).toBe("passed");
  });
  it("reads an Arabic line, with diacritics and Arabic digits", async () => {
    const script = "تمرُنا طازجٌ منذ ٣ أجيال";
    const text = "تمرنا طازج منذ 3 اجيال";
    const heard = { async transcribe() { return { text,
      words: ["تمرنا", "طازج", "منذ", "3", "اجيال"].map((word, k) => ({
        word, start: k * 0.5, end: k * 0.5 + 0.4 })) }; } };
    const r = await checkDialogue({ file: "c.mp4", script, lang: "ar",
      seconds: 5 }, heard);
    expect(r.verdict).toBe("passed");
    const bad = await checkDialogue({ file: "c.mp4", script, lang: "ar",
      seconds: 5 }, say("hello there friend"));
    expect(bad.verdict).toBe("failed");
  });
});
