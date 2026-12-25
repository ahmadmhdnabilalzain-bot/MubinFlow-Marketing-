// Dead air, smart cut and audiograms, proved on footage and sound made
// with FFmpeg's lavfi sources and measured on what comes out.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { makeAudiogram } from "../src/audiogram";
import { keepRanges, removeDeadAir } from "../src/dead-air";
import { rgbFrames } from "../src/ff";
import { probeSource } from "../src/probe";
import { smartCut } from "../src/smart-cut";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "time-tools-"));
const p = (n: string) => path.join(dir, n);
const run = (args: string[]) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args]);
// a 440 Hz tone for 2 s in every 3 s; the first second of each 3 s is
// silent: pauses at 0-1, 3-4 and 6-7
const TONE = "aevalsrc=0.5*sin(2*PI*440*t)*gte(mod(t\\,3)\\,1):s=48000:d=9";

const talk = p("talk.mp4");
const gop = p("gop.mp4");
run(["-f", "lavfi", "-i", "testsrc2=size=320x240:rate=25:duration=9",
  "-f", "lavfi", "-i", TONE, "-c:v", "libx264", "-pix_fmt", "yuv420p",
  "-c:a", "aac", talk]);
run(["-f", "lavfi", "-i", "testsrc2=size=320x240:rate=25:duration=6",
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-g", "15", "-keyint_min",
  "15", "-sc_threshold", "0", gop]);
const talkGop = p("talkgop.mp4");
run(["-f", "lavfi", "-i", "testsrc2=size=320x240:rate=25:duration=6",
  "-f", "lavfi", "-i", TONE.replace("d=9", "d=6"), "-c:v", "libx264",
  "-pix_fmt", "yuv420p", "-g", "15", "-keyint_min", "15", "-sc_threshold",
  "0", "-c:a", "aac", talkGop]);

describe("keepRanges", () => {
  const m = { before: 0.15, after: 0.2 };
  it("keeps speech with a margin either side", () => {
    const s = [{ start: 0, end: 1 }, { start: 3, end: 4 }];
    const k = keepRanges(s, 6, m);
    expect(k).toHaveLength(2);
    expect(k[0]).toEqual({ start: 0.85, end: 3.2 });
    expect(k[1]!.start).toBeCloseTo(3.85);
    expect(k[1]!.end).toBe(6);
  });
  it("joins ranges whose margins touch", () => {
    const k = keepRanges([{ start: 1, end: 1.3 }], 3, m);
    expect(k).toEqual([{ start: 0, end: 3 }]);
  });
  it("keeps nothing when the whole file is a pause", () => {
    expect(keepRanges([{ start: 0, end: 5 }], 5, m)).toEqual([]);
  });
  it("drops the words it is told to, and no others", () => {
    const k = keepRanges([], 4, m, [{ start: 1, end: 1.5 }]);
    expect(k).toEqual([{ start: 0, end: 1 }, { start: 1.5, end: 4 }]);
  });
});

describe("dead air", () => {
  it("cuts the pauses and measures its own output", async () => {
    const out = p("tight.mp4");
    const r = await removeDeadAir(talk, out);
    expect(r.silences).toHaveLength(3);
    expect(r.silences[1]!.start).toBeCloseTo(3, 1);
    const sum = r.kept.reduce((a, k) => a + k.end - k.start, 0);
    expect(Math.abs(r.measuredSeconds - sum)).toBeLessThanOrEqual(1 / 25);
    expect(r.measuredSeconds).toBeLessThan(8);
    expect(r.checks.durationWithinOneFrame).toBe(true);
    const m = await probeSource(out);
    expect(m.video!.frames).toBeCloseTo(sum * 25, -0.5);
    expect(m.audio).not.toBeNull();
  }, 60000);

  it("gives a source-to-output time map", async () => {
    const r = await removeDeadAir(talk, p("map.mp4"));
    expect(r.timeMap[0]!.outputStart).toBe(0);
    for (let i = 1; i < r.timeMap.length; i++) {
      const a = r.timeMap[i - 1]!;
      expect(r.timeMap[i]!.outputStart).toBeCloseTo(
        a.outputStart + a.sourceEnd - a.sourceStart, 6);
    }
  }, 60000);

  it("drops the filler the caller names and no other word", async () => {
    const words = [{ start: 1.5, end: 1.9 }, { start: 2.2, end: 2.6 }];
    const a = await removeDeadAir(talk, p("f0.mp4"), { words });
    const b = await removeDeadAir(talk, p("f1.mp4"),
      { words, fillerIndices: [1] });
    expect(b.measuredSeconds).toBeCloseTo(a.measuredSeconds - 0.4, 1);
  }, 90000);

  it("refuses a filler index that is not a word", async () => {
    await expect(removeDeadAir(talk, p("x.mp4"),
      { words: [], fillerIndices: [3] })).rejects.toThrow(/not a word/);
  });

  it("refuses when nothing is left", async () => {
    await expect(removeDeadAir(talk, p("none.mp4"),
      { noiseDb: 0, minSeconds: 0.1, margins: { before: 0, after: 0 } }))
      .rejects.toThrow(/nothing is left/);
  }, 60000);

  it("refuses sound with no picture", async () => {
    const wav = p("tone.wav");
    run(["-f", "lavfi", "-i", TONE, wav]);
    await expect(removeDeadAir(wav, p("y.mp4")))
      .rejects.toThrow(/picture and sound/);
  });
});

describe("smart cut", () => {
  it("copies the middle and re-encodes only the ends", async () => {
    const out = p("cut.mp4");
    const r = await smartCut(gop, out, 0.2, 4.8);
    expect(r.frames).toBe(115);
    expect(r.copiedFrames).toBeGreaterThan(0);
    expect(r.reencodedFrames).toBe(r.frames - r.copiedFrames);
    expect(r.reencodedFrames).toBeLessThan(30);
    expect(r.copyFromFrame % 15).toBe(0);
    const f = await rgbFrames(out, { w: 64, h: 36 });
    expect(f.data).toHaveLength(115);
    expect(r.checks.firstFrameDiff).toBeLessThan(r.checks.tolerance);
    expect(r.checks.lastFrameDiff).toBeLessThan(r.checks.tolerance);
  }, 90000);

  it("keeps the sound, in sync, over the whole span", async () => {
    const out = p("snd.mp4");
    const r = await smartCut(talkGop, out, 0.2, 4.8);
    expect(r.sound).toMatchObject({ codec: "aac", rate: 48000 });
    expect(Math.abs(r.sound!.startOffsetSeconds)).toBeLessThanOrEqual(0.04);
    expect(Math.abs(r.sound!.endOffsetSeconds)).toBeLessThanOrEqual(0.04);
    const info = await probeSource(out);
    expect(info.video!.frames).toBe(115);
    expect(info.audio).toMatchObject({ rate: 48000, channels: 1 });
    expect(info.seconds).toBeCloseTo(4.6, 1);
  }, 90000);

  it("says so when the source has no sound", async () => {
    const r = await smartCut(gop, p("nosnd.mp4"), 0.2, 4.8);
    expect(r.sound).toBeNull();
    expect((await probeSource(p("nosnd.mp4"))).audio).toBeNull();
  }, 90000);

  it("has the right first frame of the source", async () => {
    const out = p("cut2.mp4");
    await smartCut(gop, out, 1, 3.4);
    const [a, b] = await Promise.all([rgbFrames(out, { w: 64, h: 36 }),
      rgbFrames(gop, { w: 64, h: 36, ss: 1, t: 2.4 })]);
    let d = 0;
    for (let i = 0; i < a.data[0]!.length; i++) {
      d += Math.abs(a.data[0]![i]! - b.data[0]![i]!);
    }
    expect(d / a.data[0]!.length).toBeLessThan(8);
  }, 90000);

  it("refuses a cut with no whole group to copy", async () => {
    await expect(smartCut(gop, p("s.mp4"), 0.1, 0.5))
      .rejects.toThrow(/nothing can be copied.*accurate cut/);
  });

  it("refuses another codec and says why", async () => {
    const m = p("mpeg4.mp4");
    run(["-f", "lavfi", "-i", "testsrc2=size=320x240:rate=25:duration=3",
      "-c:v", "mpeg4", m]);
    await expect(smartCut(m, p("m.mp4"), 0.2, 2))
      .rejects.toThrow(/mpeg4, not H\.264.*accurate cut/);
  });

  it("refuses a profile the encoder cannot match", async () => {
    const hi = p("444.mp4");
    run(["-f", "lavfi", "-i", "testsrc2=size=320x240:rate=25:duration=3",
      "-c:v", "libx264", "-pix_fmt", "yuv444p", "-g", "15", hi]);
    await expect(smartCut(hi, p("h.mp4"), 0.2, 2))
      .rejects.toThrow(/profile.*accurate cut/);
  });
});

describe("audiogram", () => {
  const tone = p("tone.m4a");
  run(["-f", "lavfi", "-i", "sine=f=330:d=3,volume=4", "-c:a", "aac", tone]);
  const wave = { colour: "#ffffff", position: 0.5, height: 200 };

  it("makes a 1080x1920 wave over a colour", async () => {
    const out = p("a.mp4");
    const r = await makeAudiogram(tone, out, { size: "1080x1920", wave,
      background: { colour: "#102030" } });
    expect(r.loudness.diffLu).toBeLessThanOrEqual(0.5);
    expect(r.fps).toBe(30);
    expect(Math.abs(r.videoSeconds - r.soundSeconds)).toBeLessThanOrEqual(
      1 / 30);
    await expect(makeAudiogram(tone, p("slow.mp4"), { size: "1080x1920",
      wave, fps: 25, background: { colour: "#102030" } }))
      .rejects.toThrow(/30 to 60/);
    const info = await probeSource(out);
    expect([info.video!.width, info.video!.height]).toEqual([1080, 1920]);
    const f = await rgbFrames(out, { w: 1080, h: 1920, ss: 1, t: 0.04 });
    const px = (x: number, y: number) => f.data[0]![(y * 1080 + x) * 3]!;
    expect(px(540, 100)).toBeLessThan(40); // above the wave: background
    let white = 0;
    for (let y = 860; y < 1060; y++) {
      for (let x = 0; x < 1080; x += 4) if (px(x, y) > 200) white++;
    }
    expect(white).toBeGreaterThan(50); // the wave is drawn in white
    for (let y = 0; y < 700; y += 7) expect(px(300, y)).toBeLessThan(40);
  }, 90000);

  it("takes the other sizes and a still image", async () => {
    const img = p("still.png");
    run(["-f", "lavfi", "-i", "color=c=red:s=400x400", "-frames:v", "1",
      img]);
    for (const size of ["1080x1080", "1920x1080"] as const) {
      const out = p(`${size}.mp4`);
      await makeAudiogram(tone, out, { size, wave,
        background: { image: img } });
      const info = await probeSource(out);
      expect(`${info.video!.width}x${info.video!.height}`).toBe(size);
    }
  }, 120000);

  it("refuses a wave that does not fit and a bad colour", async () => {
    await expect(makeAudiogram(tone, p("b.mp4"), { size: "1080x1080",
      wave: { ...wave, height: 2000 }, background: { colour: "#000000" } }))
      .rejects.toThrow(/does not fit/);
    await expect(makeAudiogram(tone, p("c.mp4"), { size: "1080x1080",
      wave, background: { colour: "red" } })).rejects.toThrow(/#rrggbb/);
  });

  it("refuses a sound it cannot measure", async () => {
    const quiet = p("quiet.wav");
    run(["-f", "lavfi", "-i", "anullsrc=d=2", quiet]);
    await expect(makeAudiogram(quiet, p("d.mp4"), { size: "1080x1080",
      wave, background: { colour: "#000000" } }))
      .rejects.toThrow(/no sound that can be measured/);
  });
});
