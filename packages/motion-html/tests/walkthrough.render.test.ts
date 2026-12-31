import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  marketingMixArgs, marketingPlaceCues, marketingRenderWalkthrough,
  formats, type Format,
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

});
