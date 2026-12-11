import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkVoiceFree, duck, duckFilter, judgeVoice, measureLoudness,
  separate } from "../src";

const dir = mkdtempSync(join(tmpdir(), "sep-"));
function tones(name: string, hz: number[], secs = 2) {
  const f = join(dir, name);
  const src = hz.map((h) => `sine=f=${h}:d=${secs}:r=16000`);
  const args = ["-hide_banner", "-loglevel", "error", "-y"];
  src.forEach((s) => args.push("-f", "lavfi", "-i", s));
  const mix = src.length > 1
    ? `amix=inputs=${src.length}:normalize=0` : "anull";
  args.push("-filter_complex", `${src.map((_, i) => `[${i}:a]`)
    .join("")}${mix},aformat=sample_fmts=s16:channel_layouts=stereo`,
  f);
  execFileSync("ffmpeg", args);
  return f;
}

describe("separate (stub backend, offline)", () => {
  it("puts the high tone in the voice stem", async () => {
    const mix = tones("mix.wav", [200, 2000]);
    const s = await separate(mix, join(dir, "o1"), { backend: "stub" });
    const v = await measureLoudness(s.vocals);
    const m = await measureLoudness(s.instrumental);
    // K-weighting favours 2 kHz, so compare presence, not equality.
    expect(v.lufs).toBeGreaterThan(m.lufs);
    expect(m.lufs).toBeGreaterThan(-40);
  });
});

describe("voice-free check", () => {
  it("passes a music-only track", async () => {
    const r = await checkVoiceFree(tones("music.wav", [200]),
      join(dir, "o2"), { backend: "stub" });
    expect(r.voiceFree).toBe(true);
  });
  it("fails a track with voice-band content", async () => {
    const r = await checkVoiceFree(tones("talk.wav", [200, 2000]),
      join(dir, "o3"), { backend: "stub" });
    expect(r.voiceFree).toBe(false);
  });
  it("treats a silent voice stem as free", () => {
    expect(judgeVoice(-Infinity, -20).voiceFree).toBe(true);
    expect(judgeVoice(-30, -20).voiceFree).toBe(false);
  });
});

describe("duck", () => {
  it("lowers music while the voice speaks", async () => {
    const music = tones("bed.wav", [200], 3);
    const voice = join(dir, "voice.wav");
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y",
      "-f", "lavfi", "-i", "sine=f=1000:d=3:r=16000",
      "-af", "volume=0.5", voice]);
    const out = join(dir, "ducked.wav");
    await duck(music, voice, out);
    const plain = join(dir, "plain.wav");
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y",
      "-i", music, "-i", voice, "-filter_complex",
      "amix=inputs=2:normalize=0", plain]);
    const [a, b] = await Promise.all([measureLoudness(out),
      measureLoudness(plain)]);
    expect(a.lufs).toBeLessThan(b.lufs);
  });
  it("builds a side-chain filter", () => {
    expect(duckFilter({ ratio: 4 })).toContain("ratio=4");
  });
});
