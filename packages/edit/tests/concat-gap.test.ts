// The four steps built from the Concat survey, proved with FFmpeg's
// own test sources and measured on what comes out: a freeze in the
// middle of a clip, a voice clean-up, a colour key, a join by name.
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { noiseFloor } from "../src/clean";
import { conformClip } from "../src/conform";
import { freeze } from "../src/cut";
import { rgbFrames } from "../src/ff";
import { joinKinds, setJoin } from "../src/joins";
import { keyCoverage } from "../src/key";
import { clipSeconds, layout } from "../src/layout";
import { mixSound } from "../src/mix";
import { probeSource } from "../src/probe";
import { readTimeline, videoTrack, type Timeline } from "../src/timeline";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "concat-gap-"));
const p = (n: string) => path.join(dir, n);
const run = (args: string[]) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args]);

// green screen with a red box moving across it, and a noisy tone
const screen = p("screen.mp4");
run(["-f", "lavfi", "-i", "color=c=0x00ff00:s=320x180:r=25:d=4",
  "-f", "lavfi", "-i", "color=c=red:s=80x80:r=25:d=4", "-filter_complex",
  "[0][1]overlay=x=60+t*30:y=50", "-c:v", "libx264", "-pix_fmt",
  "yuv420p", screen]);
const flat = p("flat.mp4");
run(["-f", "lavfi", "-i", "color=c=0x7050a0:s=320x180:r=25:d=4,"
  + "noise=alls=40:allf=t", "-c:v",
  "libx264", "-pix_fmt", "yuv420p", flat]);
const noisy = p("noisy.mp4");
run(["-f", "lavfi", "-i", "color=c=gray:s=320x180:r=25:d=6",
  "-f", "lavfi", "-i", "aevalsrc=0.4*sin(2*PI*(220+60*sin(2*PI*3*t))*t)"
  + "*(0.6+0.4*sin(2*PI*4*t))*gte(mod(t\\,2)\\,1):s=48000:d=6",
  "-f", "lavfi", "-i", "anoisesrc=d=6:c=white:a=0.05:r=48000:s=3",
  "-filter_complex", "[1][2]amix=inputs=2:normalize=0[a]",
"-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-pix_fmt", "yuv420p",
"-c:a", "aac", noisy]);

function tl(ids: string[]): Timeline {
  const r = readTimeline({ canvas: { width: 320, height: 180, fps: 25 },
    sources: [{ id: "screen", path: screen }, { id: "flat", path: flat },
      { id: "noisy", path: noisy }],
    tracks: [{ id: "v", kind: "video", items: ids.map((s) => ({ id:
      `c-${s}`, source: s, in: 0, out: s === "noisy" ? 6 : 4 })) }] });
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r.timeline;
}
const ids = (t: Timeline) => videoTrack(t)!.items.map((c) => c.id);

describe("freeze in the middle of a clip", () => {
  it("runs, holds, runs on, and adds only the hold", () => {
    const t = tl(["flat"]);
    const f = freeze(t, "c-flat", 1.5, 2, "freeze");
    expect(ids(f)).toEqual(["c-flat-a", "c-flat-freeze", "c-flat-b"]);
    const len = (x: Timeline) => videoTrack(x)!.items
      .reduce((s, c) => s + clipSeconds(c).seconds, 0);
    expect(len(f)).toBeCloseTo(len(t) + 2, 2);
    const hold = videoTrack(f)!.items[1]!;
    expect(hold.hold).toBe(2);
    expect(hold.in).toBeCloseTo(1.5, 3);
    expect(hold.audio.mute).toBe(true);
  });
  it("refuses a freeze outside the clip or on a ramp", () => {
    expect(() => freeze(tl(["flat"]), "c-flat", 9, 1, "freeze"))
      .toThrow(/outside/);
    const t = tl(["flat"]);
    const [c] = videoTrack(t)!.items;
    for (const extra of [{ ramp: {} }, { hold: 1, effect: "freeze" },
      { reverse: true }]) {
      const marked = { ...t, tracks: t.tracks.map((k) => ({ ...k,
        items: [{ ...c, ...extra }] })) } as unknown as Timeline;
      expect(() => freeze(marked, "c-flat", 1, 1, "freeze"))
        .toThrow(/not frozen/);
    }
  });
  it("holds one picture for the whole freeze when rendered", async () => {
    const f = freeze(tl(["flat"]), "c-flat", 1, 1, "freeze");
    const placed = layout(f)[1]!;
    const file = await conformClip(f, placed, flat, dir);
    const r = await rgbFrames(file, { w: 32, h: 18 });
    expect(r.data).toHaveLength(25);
    const gap = r.data[0]!.reduce((s, v, i) => s
      + Math.abs(v - r.data[24]![i]!), 0) / r.data[0]!.length;
    expect(gap).toBeLessThan(2);
  });
});

describe("a join by name", () => {
  it("sets a studio join and takes it off again", () => {
    const t = tl(["flat", "screen"]);
    const j = setJoin(t, "c-screen", "dissolve", 0.6);
    expect(videoTrack(j)!.items[1]!.join).toMatchObject({
      kind: "dissolve", seconds: 0.6 });
    expect(videoTrack(setJoin(j, "c-screen", null))!.items[1]!.join)
      .toBeUndefined();
  });
  it("refuses a name the studio does not have, and lists the set", () => {
    const t = tl(["flat", "screen"]);
    expect(() => setJoin(t, "c-screen", "sparkle")).toThrow(/studio has/);
    expect(joinKinds().length).toBeGreaterThanOrEqual(8);
    expect(() => setJoin(t, "c-flat", "dissolve")).toThrow(/first clip/);
  });
  it("refuses a length the join does not read well at", () => {
    const t = tl(["flat", "screen"]);
    expect(() => setJoin(t, "c-screen", "whip-blur-push", 0.6))
      .toThrow(/frames must be 5 to 14/);
    const j = setJoin(t, "c-screen", "whip-blur-push", 0.4);
    expect(videoTrack(j)!.items[1]!.join!.kind).toBe("whip-blur-push");
  });
});

describe("a colour key", () => {
  it("sees a screen where there is one and none where there is not",
    async () => {
      const k = { colour: "#00ff00", similarity: 0.15 };
      expect(await keyCoverage(screen, 1, k)).toBeGreaterThan(0.8);
      expect(await keyCoverage(flat, 1, k)).toBeLessThan(0.08);
    });
  it("puts the subject over the chosen colour", async () => {
    const t = tl(["screen"]);
    const c = videoTrack(t)!.items[0]!;
    c.key = { colour: "#00ff00", similarity: 0.2, blend: 0.05,
      despill: true, behind: "#0000ff" };
    const file = await conformClip(t, layout(t)[0]!, screen, dir);
    const r = await rgbFrames(file, { w: 320, h: 180, ss: 0.5, t: 0.04 });
    const px = (x: number, y: number) => [0, 1, 2].map((i) =>
      r.data[0]![(y * 320 + x) * 3 + i]!);
    const bg = px(10, 10);
    expect(bg[2]).toBeGreaterThan(200);
    expect(bg[1]).toBeLessThan(40);
    const box = px(60 + 15 + 40, 50 + 40);
    expect(box[0]).toBeGreaterThan(180);
    expect(box[1]).toBeLessThan(60);
  });
});

describe("a voice clean-up", () => {
  /** Mean level (dB) of a span of a mix. */
  const level = (f: string, ss: number) => Number(/mean_volume: (-?[\d.]+)/
    .exec(spawnSync("ffmpeg", ["-hide_banner", "-ss", String(ss), "-t",
      "0.6", "-i", f, "-af", "volumedetect", "-f", "null", "-"],
    { encoding: "utf8" }).stderr)![1]);
  async function mix(clean?: number): Promise<string> {
    const t = tl(["noisy"]);
    if (clean) videoTrack(t)!.items[0]!.audio.clean = { strength: clean,
      floorDb: await noiseFloor(noisy, 0, 6) };
    const out = p(`mix-${clean ?? 0}.wav`);
    await mixSound(t, layout(t), new Map([["noisy", noisy]]),
      new Map([["noisy", await probeSource(noisy)]]), out, 6);
    return out;
  }
  it("takes the hiss down and keeps the voice", async () => {
    const raw = await mix();
    const cleaned = await mix(8);
    // pauses are 0-1 s, 2-3 s: only hiss; 1.2 s on: voice and hiss
    const hissDrop = level(raw, 0.2) - level(cleaned, 0.2);
    const voiceDrop = level(raw, 1.2) - level(cleaned, 1.2);
    console.log("clean: hiss down", hissDrop.toFixed(1), "dB; voice down",
      voiceDrop.toFixed(1), "dB");
    expect(hissDrop).toBeGreaterThan(10);
    expect(voiceDrop).toBeLessThan(3);
  });
});
