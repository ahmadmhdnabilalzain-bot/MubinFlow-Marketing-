// Approved stems stay as approved, and two versions are compared at
// equal loudness.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { changedStems, equalLoudness, freezeStems, measureLoudness }
  from "../src";

const dir = () => mkdtempSync(join(tmpdir(), "stems-"));
const tone = (file: string, db: number) => execFileSync("ffmpeg",
  ["-v", "error", "-y", "-f", "lavfi", "-i",
    "sine=frequency=440:duration=4", "-af", `volume=${db}dB`, file]);

describe("frozen stems", () => {
  it("names a stem that changed, and only that one", async () => {
    const d = dir();
    const files = { bed: join(d, "bed.wav"), fx: join(d, "fx.wav") };
    tone(files.bed, -10);
    tone(files.fx, -12);
    const lock = await freezeStems(files);
    expect(await changedStems(lock, files)).toEqual([]);
    tone(files.fx, -20);
    expect(await changedStems(lock, files)).toEqual(["fx"]);
  });
  it("names a stem that is gone", async () => {
    const d = dir();
    const bed = join(d, "bed.wav");
    writeFileSync(bed, "x");
    const lock = await freezeStems({ bed });
    expect(await changedStems(lock, {})).toEqual(["bed"]);
  });
  it("refuses to freeze a file that is not there", async () => {
    await expect(freezeStems({ bed: "/no/such.wav" })).rejects
      .toThrow(/ENOENT/);
  });
});

describe("equal loudness", () => {
  it("brings the louder copy down to the quieter one", async () => {
    const d = dir();
    const a = join(d, "a.wav");
    const b = join(d, "b.wav");
    tone(a, -6);
    tone(b, -14);
    const r = await equalLoudness(a, b, d);
    expect(r.gainDb.a).toBeCloseTo(-8, 0);
    expect(r.gainDb.b).toBe(0);
    const [ma, mb] = await Promise.all(r.files.map(measureLoudness));
    expect(Math.abs(ma!.lufs - mb!.lufs)).toBeLessThan(0.3);
  });
  it("refuses a silent version", async () => {
    const d = dir();
    const a = join(d, "a.wav");
    const b = join(d, "b.wav");
    tone(a, -6);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
      "anullsrc", "-t", "4", b]);
    await expect(equalLoudness(a, b, d)).rejects.toThrow(/silent/);
  });
});
