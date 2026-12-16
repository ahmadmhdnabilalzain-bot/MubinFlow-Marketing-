// Take check against audio made by FFmpeg: a clean tone and one fault
// each, a fake speech-to-text, and the retry. No paid call.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  FAILED_CHECK, checkTake, checkedTake, wordErrorRate,
  type Generate, type Transcribe,
} from "../src";

const dir = mkdtempSync(join(tmpdir(), "take-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** A tone made by FFmpeg, with an optional filter, as WAV bytes. */
function tone(name: string, seconds: number, filter = "volume=1.37") {
  const out = join(dir, `${name}.wav`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    `sine=frequency=440:sample_rate=48000:duration=${seconds}`,
    "-af", filter, "-c:a", "pcm_s16le", out]);
  return new Uint8Array(readFileSync(out));
}
const names = (r: { measures: { name: string; pass: boolean }[] }) =>
  r.measures.filter((x) => !x.pass).map((x) => x.name);
const measure = (r: { measures: { name: string; value: number }[] },
  n: string) => r.measures.find((x) => x.name === n)?.value;

const SCRIPT = "fresh bread baked at dawn every single day";
const hears = (text: string): Transcribe => async () => ({ ok: true,
  cost: 0, costBasis: "by table", transcript: { service: "scribe",
    model: "fake", language: "en", durationSeconds: 4,
    words: text.split(" ").map((t, i) => ({ text: t, start: i,
      end: i + 0.5 })) } });
const voice = (t: Transcribe) => ({ kind: "voice" as const,
  wantedSeconds: 4, script: SCRIPT, transcribe: t });
const effect = { kind: "effect" as const, wantedSeconds: 4 };

describe("take check", () => {
  it("passes a clean take and reports every number", async () => {
    const r = await checkTake(tone("clean", 4), effect);
    expect(names(r)).toEqual([]);
    expect(r.pass).toBe(true);
    expect(r.measures).toHaveLength(7);
    expect(measure(r, "loudness")).toBeGreaterThan(-21);
    expect(measure(r, "loudness")).toBeLessThan(-17);
  });

  it("finds clipping and a true peak over the limit", async () => {
    const r = await checkTake(tone("clip", 4, "volume=8"), effect);
    expect(names(r)).toEqual(expect.arrayContaining(
      ["clipping", "true-peak"]));
    expect(measure(r, "clipping")).toBeGreaterThan(1000);
    expect(r.pass).toBe(false);
  });

  it("finds long silence at the start, inside and at the end",
    async () => {
      const lead = await checkTake(tone("lead", 4,
        "volume=1.37,volume=enable='lt(t,1.5)':volume=0"), effect);
      expect(names(lead)).toContain("lead-silence");
      expect(measure(lead, "lead-silence")).toBeCloseTo(1.5, 1);
      const mid = await checkTake(tone("mid", 4,
        "volume=1.37,volume=enable='between(t,0.5,3.5)':volume=0"), effect);
      expect(names(mid)).toContain("gap");
      expect(measure(mid, "gap")).toBeCloseTo(3, 1);
      const end = await checkTake(tone("end", 4,
        "volume=1.37,volume=enable='gt(t,2)':volume=0"), effect);
      expect(names(end)).toContain("trail-silence");
    });

  it("finds a take of the wrong length", async () => {
    const r = await checkTake(tone("short", 2), effect);
    expect(names(r)).toContain("length");
    expect(measure(r, "length")).toBeCloseTo(2, 1);
  });

  it("finds a take that is too quiet", async () => {
    const r = await checkTake(tone("quiet", 4, "volume=0.01"), effect);
    expect(names(r)).toContain("loudness");
  });

  it("checks a voice line against its script", async () => {
    const ok = await checkTake(tone("v1", 4), voice(hears(SCRIPT)));
    expect(ok.pass).toBe(true);
    expect(ok.heard).toBe(SCRIPT);
    const bad = await checkTake(tone("v2", 4),
      voice(hears("fresh bread at noon")));
    expect(names(bad)).toEqual(["word-error-rate"]);
    expect(measure(bad, "word-error-rate")).toBeGreaterThan(0.15);
  });

  it("refuses to pass a voice when speech to text fails", async () => {
    const down: Transcribe = async () => ({ ok: false,
      code: "provider-error", message: "down" } as never);
    await expect(checkTake(tone("v3", 4), voice(down)))
      .rejects.toThrow("speech to text failed: down");
  });

  it("refuses audio FFmpeg cannot read", async () => {
    await expect(checkTake(new Uint8Array([1, 2, 3]), effect))
      .rejects.toThrow("ffmpeg could not read the audio");
  });

  it("counts word errors, Arabic included", () => {
    expect(wordErrorRate("a b c d", "a b c d")).toBe(0);
    expect(wordErrorRate("a b c d", "a x c")).toBe(0.5);
    expect(wordErrorRate("مرحبا بكم في مخبزنا", "مرحبًا بكم في مخبزنا"))
      .toBe(0);
  });
});

describe("checked take", () => {
  const made = (bytes: Uint8Array) => ({ ok: true as const, bytes,
    extension: "wav" });
  const clean = tone("c2", 4);
  const clipped = tone("c3", 4, "volume=8");

  it("keeps a clean first take and makes no second", async () => {
    const seeds: number[] = [];
    const gen: Generate = async (s) => { seeds.push(s);
      return made(clean); };
    const r = await checkedTake(gen, effect, 7);
    expect(r).toMatchObject({ ok: true, seed: 7 });
    expect(seeds).toEqual([7]);
    expect((r as { label?: string }).label).toBeUndefined();
  });

  it("retries once with a new seed and returns the good one",
    async () => {
      const seeds: number[] = [];
      const gen: Generate = async (s) => { seeds.push(s);
        return made(s === 7 ? clipped : clean); };
      const r = await checkedTake(gen, effect, 7);
      expect(seeds).toEqual([7, 8]);
      expect(r).toMatchObject({ ok: true, seed: 8 });
      const t = r as { reports: { pass: boolean }[]; label?: string };
      expect(t.reports.map((x) => x.pass)).toEqual([false, true]);
      expect(t.label).toBeUndefined();
    });

  it("marks the second failure and keeps both reports", async () => {
    const seeds: number[] = [];
    const gen: Generate = async (s) => { seeds.push(s);
      return made(clipped); };
    const r = await checkedTake(gen, effect, 1) as
      { label: string; reports: { pass: boolean }[] };
    expect(seeds).toEqual([1, 2]);
    expect(r.label).toBe(FAILED_CHECK);
    expect(r.reports.map((x) => x.pass)).toEqual([false, false]);
  });

  it("returns a refusal from the generator without a retry",
    async () => {
      let calls = 0;
      const gen: Generate = async () => { calls += 1;
        return { ok: false, code: "invalid-input", message: "no" } as
          never; };
      const r = await checkedTake(gen, effect);
      expect(r).toMatchObject({ ok: false, message: "no" });
      expect(calls).toBe(1);
    });
});
