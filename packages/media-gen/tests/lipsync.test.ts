import { describe, expect, it } from "vitest";
import {
  acceptClip, dialectAllowed, figuresLost, normalise, transcriptDiff,
  unattested,
} from "../src/lipsync-check";
import { LIPSYNC_MODELS, rankByEvidence } from "../src/lipsync-models";
import {
  checkClip, lipsyncCost, planSpeech, speechSeconds,
} from "../src/lipsync-plan";

const ar = "مرحبا بكم في المتجر. السعر 50 درهماً فقط. تفضلوا بزيارتنا اليوم.";

describe("lip-sync plan", () => {
  it("refuses a model whose clip limit is not found", () => {
    const p = planSpeech(ar, "ar", "sync_so/lipsync-3");
    expect(p.ok).toBe(false);
  });
  it("refuses an unknown model", () => {
    expect(planSpeech(ar, "ar", "nope").ok).toBe(false);
  });
  it("refuses a clip over the limit", () => {
    const long = Array(40).fill("كلمة").join(" ");
    expect(checkClip(long, "ar", "bytedance/seedance-2.5").ok).toBe(false);
    expect(checkClip("مرحبا بكم", "ar", "bytedance/seedance-2.5").ok)
      .toBe(true);
  });
  it("refuses one sentence longer than the room", () => {
    const long = Array(40).fill("word").join(" ") + ".";
    expect(planSpeech(long, "en", "bytedance/seedance-2.5").ok).toBe(false);
  });
  it("splits long speech and makes every second shot a cut-away", () => {
    const text = Array(6).fill("This is a sentence of about ten words " +
      "said clearly here.").join(" ");
    const p = planSpeech(text, "en", "bytedance/seedance-2.5");
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.shots.length).toBeGreaterThan(2);
    expect(p.shots.every((s) => s.seconds <= 8)).toBe(true);
    expect(p.shots.map((s) => s.kind).slice(0, 2)).toEqual(["face",
      "cutaway"]);
  });
  it("refuses an empty script", () => {
    expect(planSpeech("  ", "en", "bytedance/seedance-2.5").ok).toBe(false);
  });
  it("estimates seconds from words", () => {
    expect(speechSeconds("one two three four five", "en")).toBeCloseTo(1.79,
      1);
  });
  it("prices only a model with a quoted price", () => {
    const p = planSpeech("Hello there friend.", "en",
      "bytedance/seedance-2.5");
    if (!p.ok) throw new Error("plan");
    expect(lipsyncCost(p, "bytedance/seedance-2.5")).toBeGreaterThan(0);
    expect(lipsyncCost(p, "sand/magi-2")).toBeNull();
  });
});

describe("transcript and accept checks", () => {
  it("ignores diacritics, alef forms and Eastern digits", () => {
    expect(normalise("أَهلاً ٥٠")).toEqual(["اهلا", "50"]);
  });
  it("matches word for word and reports a lost word", () => {
    expect(transcriptDiff(ar, ar).match).toBe(true);
    const d = transcriptDiff(ar, ar.replace("فقط", ""));
    expect(d.match).toBe(false);
    expect(d.missing).toContain("فقط");
  });
  it("catches a lost figure", () => {
    expect(figuresLost("price 50 dirhams", "price fifty dirhams"))
      .toEqual(["50"]);
  });
  it("accepts a clean clip and names every fault otherwise", () => {
    const good = { mouth: 5, teeth: 4, hands: 5 };
    expect(acceptClip(ar, ar, good).ok).toBe(true);
    const bad = acceptClip(ar, ar.replace("اليوم", ""),
      { mouth: 3, teeth: 4, hands: 5 });
    expect(bad.ok).toBe(false);
    expect(bad.faults.length).toBe(2);
  });
});

describe("attested usage and ranking", () => {
  it("returns a phrase with fewer than two dated sources", () => {
    const s = (d: string) => ({ link: "https://example.ae/a", date: d });
    expect(unattested([
      { phrase: "a", sources: [s("2026-01-01"), s("2026-02-01")] },
      { phrase: "b", sources: [s("2026-01-01")] },
      { phrase: "c", sources: [s("2026-01-01"), s("soon")] },
    ])).toEqual(["b", "c"]);
  });
  it("keeps dialect out of health, finance and religion", () => {
    expect(dialectAllowed("finance")).toBe(false);
    expect(dialectAllowed("retail")).toBe(true);
  });
  it("ranks no model before a proof has passed", () => {
    expect(rankByEvidence([])).toEqual([]);
    expect(LIPSYNC_MODELS.length).toBeGreaterThan(3);
  });
  it("ranks passing models by score, then price", () => {
    const e = (modelId: string, m: number, t = true) => ({ modelId,
      mouth: m, teeth: 5, hands: 5, transcriptMatch: t });
    expect(rankByEvidence([e("sand/magi-2", 4), e("sync_so/lipsync-3", 5),
      e("bytedance/seedance-2.5", 3), e("xai/grok-video-1.5", 5, false)]))
      .toEqual(["sync_so/lipsync-3", "sand/magi-2"]);
  });
});
