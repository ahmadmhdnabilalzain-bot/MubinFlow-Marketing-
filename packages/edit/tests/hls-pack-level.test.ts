// Each rung names the H.264 level its size and rate need, in the
// playlist, in the manifest and in the encoder arguments; and a run
// that fails takes its own folders away.
import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it, vi } from "vitest";
import * as real from "../src/ff";
import { codecsFor, ladderFor, levelFor, masterPlaylist, packHls,
  rungArgs, type HlsManifest } from "../src/hls-pack";
import { work } from "./support/env";

let failOn = 0;
let calls = 0;
vi.mock("../src/ff", async (orig) => {
  const m = await orig<typeof import("../src/ff")>();
  return { ...m, ffmpeg: (a: string[]) => (++calls === failOn
    ? Promise.reject(new Error("ffmpeg stopped")) : m.ffmpeg(a)) };
});

describe("the level a rung needs", () => {
  it("rises with the picture size and the frame rate", () => {
    expect(levelFor(426, 240, 25)).toBe(21);
    expect(levelFor(640, 360, 30)).toBe(30);
    expect(levelFor(960, 540, 30)).toBe(31);
    expect(levelFor(1280, 720, 30)).toBe(31);
    expect(levelFor(1280, 720, 60)).toBe(32);
    expect(levelFor(1920, 1080, 30)).toBe(40);
  });

  it("rises with the peak rate when the picture is small", () => {
    expect(levelFor(640, 360, 30, 9000)).toBe(30);
    expect(levelFor(640, 360, 30, 12000)).toBe(31);
  });

  it("names a different level for each rung of a ladder", () => {
    const l = ladderFor(1280, 720, 30, true)!;
    expect(l.map((r) => codecsFor(r, 30, true))).toEqual(
      ["avc1.4d401e,mp4a.40.2", "avc1.4d401f,mp4a.40.2",
        "avc1.4d401f,mp4a.40.2"]);
    expect(codecsFor(l[0]!, 30, false)).toBe("avc1.4d401e");
  });

  it("is the level the encoder is told, rung by rung", () => {
    const l = ladderFor(1280, 720, 30, false)!;
    const lv = (i: number) => {
      const a = rungArgs("in.mp4", l[i]!, 30, false, "d");
      return a[a.indexOf("-level") + 1];
    };
    expect([lv(0), lv(2)]).toEqual(["3.0", "3.1"]);
  });
});

describe("the master playlist names each rung's own codecs", () => {
  it("does not give every rung level 3.1", () => {
    const l = ladderFor(1280, 720, 30, true)!.map((r) => ({ ...r,
      bandwidth: r.videoKbps * 1000, averageBandwidth: 1,
      playlist: `${r.name}/index.m3u8`, segments: 1, codecs: "" }));
    const t = masterPlaylist(l, 30, true);
    expect(t).toContain('RESOLUTION=640x360,FRAME-RATE=30.000,'
      + 'CODECS="avc1.4d401e,mp4a.40.2"');
    expect(t).toContain('RESOLUTION=1280x720,FRAME-RATE=30.000,'
      + 'CODECS="avc1.4d401f,mp4a.40.2"');
  });
});

describe("a real film", () => {
  const dir = work("hls-level");
  const src = path.join(dir, "film.mp4");
  beforeAll(async () => {
    await real.ffmpeg(["-f", "lavfi", "-i", "testsrc2=s=1280x720:r=30:d=4",
      "-c:v", "libx264", "-pix_fmt", "yuv420p", src]);
  }, 60_000);

  it("is encoded at the level the manifest says", async () => {
    const out = path.join(dir, "ok");
    const r = await packHls(src, out);
    if (!r.ok) throw new Error(r.reason);
    const m = JSON.parse(fs.readFileSync(path.join(out, "hls.json"),
      "utf8")) as HlsManifest;
    const got = [];
    for (const x of m.rungs) {
      const p = await real.ff("ffprobe", ["-v", "error", "-select_streams",
        "v:0", "-show_entries", "stream=level", "-of", "csv=p=0",
        path.join(out, x.playlist)]);
      got.push(Number(p.out.trim().split("\n")[0]));
    }
    expect(got).toEqual([30, 31, 31]);
    expect(m.rungs.map((x) => x.codecs)).toEqual(
      ["avc1.4d401e", "avc1.4d401f", "avc1.4d401f"]);
    expect(m.codecs).toBe("avc1.4d401f");
  }, 120_000);

  it("a rung that fails takes the made folders away, not the rest",
    async () => {
      const out = path.join(dir, "failed");
      fs.mkdirSync(out);
      fs.writeFileSync(path.join(out, "notes.txt"), "keep");
      calls = 0; failOn = 3;
      await expect(packHls(src, out)).rejects.toThrow("ffmpeg stopped");
      failOn = 0;
      expect(fs.readdirSync(out)).toEqual(["notes.txt"]);
    }, 120_000);

  it("a failure after the rungs also takes the playlist away",
    async () => {
      const out = path.join(dir, "no-poster");
      calls = 0; failOn = 4;
      await expect(packHls(src, out)).rejects.toThrow("ffmpeg stopped");
      failOn = 0;
      expect(fs.existsSync(out)).toBe(false);
    }, 120_000);
});
