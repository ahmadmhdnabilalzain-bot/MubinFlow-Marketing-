import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { duck, duckFilter, measureLoudness,
   } from "../src";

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
