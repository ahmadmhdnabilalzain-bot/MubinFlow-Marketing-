// Review of cm-b-hls: sources the first tests did not try.
import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { ff, ffmpeg } from "../src/ff";
import { packHls } from "../src/hls-pack";
import { work } from "./support/env";

let dir = "";
const make = (name: string, secs: number, extra: string[] = []) =>
  ffmpeg(["-f", "lavfi", "-i", `testsrc=s=640x360:r=25:d=${secs}`,
    "-c:v", "libx264", "-pix_fmt", "yuv420p", ...extra,
    path.join(dir, name)]);
beforeAll(async () => {
  dir = work("hls-review");
  await make("six.mp4", 6);
  await make("two.mp4", 2);
  // the same film marked as turned a quarter: a phone held upright
  await ffmpeg(["-display_rotation", "90", "-i", path.join(dir, "two.mp4"),
    "-c", "copy", path.join(dir, "turned.mp4")]);
}, 120_000);

const size = async (f: string) => {
  const r = await ff("ffprobe", ["-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height", "-of", "csv=p=0", f]);
  return r.out.trim().split(",").map(Number) as [number, number];
};

describe("a film marked as turned", () => {
  it("is laddered at the shape it is shown in, not as stored", async () => {
    const out = path.join(dir, "o-turned");
    const r = await packHls(path.join(dir, "turned.mp4"), out);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    // shown upright it is 360 wide and 640 high
    const top = r.manifest.rungs.at(-1)!;
    expect(top.width).toBeLessThan(top.height);
    const [w, h] = await size(path.join(out, top.name, "init.mp4"));
    expect([w, h]).toEqual([top.width, top.height]);
  }, 120_000);
});

describe("a file that is not a film", () => {
  it("is refused in words, not thrown", async () => {
    const f = path.join(dir, "words.mp4");
    fs.writeFileSync(f, "not a film at all");
    const r = await packHls(f, path.join(dir, "o-words"));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/cannot be read|no picture/);
  });
  it("a missing file is refused the same way", async () => {
    const r = await packHls(path.join(dir, "gone.mp4"),
      path.join(dir, "o-gone"));
    expect(r.ok).toBe(false);
  });
});

describe("packing again into the same folder", () => {
  it("leaves no segment of the earlier, longer film", async () => {
    const out = path.join(dir, "o-again");
    const a = await packHls(path.join(dir, "six.mp4"), out);
    expect(a.ok).toBe(true);
    const b = await packHls(path.join(dir, "two.mp4"), out);
    expect(b.ok).toBe(true);
    if (!b.ok) return;
    const left = fs.readdirSync(path.join(out, b.manifest.rungs[0]!.name))
      .filter((n) => n.endsWith(".m4s"));
    expect(left).toHaveLength(b.manifest.rungs[0]!.segments);
  }, 180_000);
});
