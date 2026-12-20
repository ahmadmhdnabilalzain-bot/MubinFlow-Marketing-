import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  marketingMixArgs, marketingPlaceCues, marketingRenderWalkthrough,
  probe, formats, type Format,
} from "../src";
import { mixCues } from "../src/walkthrough/mix";
import { brand } from "./fixtures";
import { makeScreens, validSpec } from "./walk-fixtures";

const NO_NOTES = { notes: [], sections: [] };
const dir = mkdtempSync(join(tmpdir(), "walk-render-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const files = makeScreens(join(dir, "in"));

async function render(name: string, format: Format): Promise<string> {
  const out = join(dir, `${name}.mp4`);
  await marketingRenderWalkthrough(brand, validSpec("en", files, format),
    { out, silent: true, quality: "draft", notes: NO_NOTES });
  return out;
}

const hashes = (file: string): string => execFileSync("ffmpeg",
  ["-v", "error", "-i", file, "-f", "framemd5", "-"], { encoding: "utf8" })
  .split("\n").filter((l) => l && !l.startsWith("#"))
  .map((l) => l.split(",").pop()!.trim()).join("\n");

// A walkthrough is drawn for three canvases (its spec says which); the
// 4:5 format is the post loop's.
const WALK_FORMATS: Format[] = ["16:9", "9:16", "1:1"];

describe("a six-second walkthrough in each format", () => {
  it.each(WALK_FORMATS)("%s has 180 frames, 6 s and its size", async (f) => {
    const info = probe(await render(`wt-${f.replace(":", "x")}`, f));
    expect(info.frames).toBe(180);
    expect(info.duration).toBeCloseTo(6, 1);
    expect([info.width, info.height]).toEqual(
      [formats[f].w, formats[f].h]);
  }, 240_000);

  it("two renders match frame for frame", async () => {
    const a = await render("wt-a", "9:16");
    const b = await render("wt-b", "9:16");
    expect(hashes(b)).toBe(hashes(a));
    expect(hashes(a).split("\n")).toHaveLength(180);
  }, 240_000);
});

describe("the sound cues are mixed at their times", () => {
  const snd = join(dir, "sounds");
  const tone = (rel: string, hz: number) => {
    const f = join(snd, rel);
    mkdirSync(join(f, ".."), { recursive: true });
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
      `sine=frequency=${hz}:duration=0.2`, "-ar", "44100", f]);
  };
  tone("ui/ui-click-01.wav", 1200);
  tone("ui/ui-click-02.wav", 1500);
  tone("whoosh/whoosh-swipe-01.wav", 300);
  tone("impact/impact-boom-01.wav", 90);
  writeFileSync(join(snd, "note.txt"), "synthetic stand-ins");

  it("picks a different click for the next click", () => {
    const p = marketingPlaceCues(snd, [{ at: 1, cue: "click" },
      { at: 2, cue: "click" }, { at: 3, cue: "whoosh" }]);
    expect(p.map((x) => x.file.split("/").pop())).toEqual([
      "ui-click-01.wav", "ui-click-02.wav", "whoosh-swipe-01.wav"]);
  });

  it("delays each cue to its time in the filter", () => {
    const args = marketingMixArgs("v.mp4", marketingPlaceCues(snd,
      [{ at: 1.2, cue: "click" }]), 6, "o.mp4").join(" ");
    expect(args).toContain("adelay=1200|1200");
  });

  it("is silent until the first cue and sounds after it", () => {
    const silent = join(dir, "silent.mp4");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
      "color=c=black:s=64x64:d=6:r=30", "-pix_fmt", "yuv420p", silent]);
    const out = join(dir, "mixed.mp4");
    mixCues(silent, snd, [{ at: 1.2, cue: "click" },
      { at: 4, cue: "whoosh" }], 6, out);
    const r = spawnSync("ffmpeg", ["-i", out, "-af",
      "silencedetect=n=-50dB:d=0.3", "-f", "null", "-"],
    { encoding: "utf8" });
    const ends = [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)]
      .map((m) => Number(m[1]));
    const starts = [...r.stderr.matchAll(/silence_start: ([\d.]+)/g)]
      .map((m) => Number(m[1]));
    expect(probe(out).duration).toBeCloseTo(6, 1);
    expect(ends[0]).toBeCloseTo(1.2, 1);
    expect(starts[1]).toBeCloseTo(1.4, 1);
    expect(ends[1]).toBeCloseTo(4, 1);
  });
});
