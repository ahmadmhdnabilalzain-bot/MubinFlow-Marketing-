// The HLS ladder: three rungs, matching keyframes, a master playlist
// lowest rung first, a poster, and bandwidths measured from files.
import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { ffmpeg } from "../src/ff";
import { compareGops, gopFrames, ladderFor, masterPlaylist, packFps,
  packHls, parsePlaylist, rungArgs, type HlsManifest, type RungOut }
  from "../src/hls-pack";
import { work } from "./support/env";

describe("the ladder", () => {
  it("makes three rungs, never above the source, short side first", () => {
    const l = ladderFor(1920, 1080, 29.97, true)!;
    expect(l.map((r) => r.name)).toEqual(["r360", "r540", "r720"]);
    expect(l.map((r) => r.height)).toEqual([360, 540, 720]);
    expect(l.map((r) => r.width)).toEqual([640, 960, 1280]);
    expect(l.every((r) => r.audioKbps === 96)).toBe(true);
    const small = ladderFor(640, 360, 25, false)!;
    expect(Math.max(...small.map((r) => r.height))).toBe(360);
    expect(small[0]!.audioKbps).toBe(0);
  });

  it("works from the short side, so a phone film is laddered too", () => {
    const l = ladderFor(1080, 1920, 30, true)!;
    expect(l.map((r) => r.width)).toEqual([360, 540, 720]);
    expect(l.map((r) => r.height)).toEqual([640, 960, 1280]);
  });

  it("refuses a source with a short side under 240 pixels", () => {
    expect(ladderFor(426, 238, 30, true)).toBeNull();
    expect(ladderFor(0, 0, 30, true)).toBeNull();
  });

  it("rises in rate with size", () => {
    const k = ladderFor(1280, 720, 30, true)!.map((r) => r.videoKbps);
    expect(k[0]!).toBeLessThan(k[1]!);
    expect(k[1]!).toBeLessThan(k[2]!);
  });
});

describe("matching GOPs", () => {
  it("gives every rung the same frame rate and the same gop", () => {
    expect(packFps(59.94)).toBe(30);
    expect(gopFrames(29.97)).toBe(60);
    const l = ladderFor(1280, 720, 25, true)!;
    const args = l.map((r) => rungArgs("in.mp4", r, 25, true, "/o"));
    for (const a of args) {
      const at = (f: string) => a[a.indexOf(f) + 1];
      expect(at("-g")).toBe("50");
      expect(at("-keyint_min")).toBe("50");
      expect(at("-sc_threshold")).toBe("0");
      expect(at("-force_key_frames")).toBe("expr:gte(t,n_forced*2)");
    }
  });

  it("finds rungs that cut in different places", () => {
    const a = parsePlaylist("#EXTINF:2.0,\ns0.m4s\n#EXTINF:2.0,\ns1.m4s");
    const same = parsePlaylist("#EXTINF:2.0,\nx0.m4s\n#EXTINF:2.0,\nx1.m4s");
    const late = parsePlaylist("#EXTINF:2.5,\ny0.m4s\n#EXTINF:1.5,\ny1.m4s");
    const fewer = parsePlaylist("#EXTINF:4.0,\nz0.m4s");
    expect(compareGops([a, same], 30).ok).toBe(true);
    expect(compareGops([a, late], 30)).toMatchObject({ ok: false });
    expect(compareGops([a, fewer], 30)).toMatchObject({ ok: false });
    expect(compareGops([], 30).ok).toBe(false);
  });

  it("reads the init file and the segments of a playlist", () => {
    const p = parsePlaylist('#EXTM3U\n#EXT-X-MAP:URI="init.mp4"\n' +
      "#EXTINF:2.000000,\nseg000.m4s\n#EXTINF:1.500000,\nseg001.m4s\n");
    expect(p.map).toBe("init.mp4");
    expect(p.segments).toEqual([{ uri: "seg000.m4s", duration: 2 },
      { uri: "seg001.m4s", duration: 1.5 }]);
  });
});

describe("the master playlist", () => {
  const rungs = [{ name: "r720", width: 1280, height: 720, bandwidth: 3e6,
    averageBandwidth: 2e6, playlist: "r720/index.m3u8" },
  { name: "r360", width: 640, height: 360, bandwidth: 9e5,
    averageBandwidth: 6e5, playlist: "r360/index.m3u8" }] as RungOut[];
  it("lists the lowest rung first, with size, rate and codecs", () => {
    const t = masterPlaylist(rungs, 30, true);
    const lines = t.split("\n");
    expect(lines[0]).toBe("#EXTM3U");
    expect(t.indexOf("r360/index.m3u8")).toBeLessThan(
      t.indexOf("r720/index.m3u8"));
    expect(t).toContain("RESOLUTION=640x360");
    expect(t).toContain("FRAME-RATE=30.000");
    expect(t).toContain('CODECS="avc1.4d401f,mp4a.40.2"');
    expect(masterPlaylist(rungs, 30, false)).toContain('CODECS="avc1.4d401f"');
  });
});

describe("packing a real film", () => {
  const dir = work("hls-pack");
  const src = path.join(dir, "film.mp4");
  beforeAll(async () => {
    await ffmpeg(["-f", "lavfi", "-i", "testsrc2=s=1280x720:r=30:d=7",
      "-f", "lavfi", "-i", "sine=f=440:d=7", "-c:v", "libx264",
      "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", src]);
  });

  it("writes three rungs on matching edges, a poster and a manifest",
    async () => {
      const out = path.join(dir, "ladder");
      const r = await packHls(src, out);
      if (!r.ok) throw new Error(r.reason);
      const m = JSON.parse(fs.readFileSync(path.join(out, "hls.json"),
        "utf8")) as HlsManifest;
      expect(m.rungs.map((x) => x.name)).toEqual(["r360", "r540", "r720"]);
      expect(m.rungs.every((x) => x.segments === 4)).toBe(true);
      const lists = m.rungs.map((x) => parsePlaylist(fs.readFileSync(
        path.join(out, x.playlist), "utf8")));
      expect(compareGops(lists, m.fps).ok).toBe(true);
      expect(lists[0]!.segments.map((s) => Math.round(s.duration)))
        .toEqual([2, 2, 2, 1]);
      expect(fs.statSync(path.join(out, "poster.jpg")).size).toBeGreaterThan(
        2000);
      console.log("hls bandwidths", m.rungs.map((x) => [x.name,
        x.bandwidth, x.averageBandwidth]));
    });

  it("measures bandwidth from the files, rising with the rung", async () => {
    const m = JSON.parse(fs.readFileSync(path.join(dir, "ladder", "hls.json"),
      "utf8")) as HlsManifest;
    const bw = m.rungs.map((x) => x.bandwidth);
    expect(bw[0]!).toBeLessThan(bw[1]!);
    expect(bw[1]!).toBeLessThan(bw[2]!);
    expect(m.rungs.every((x) => x.averageBandwidth <= x.bandwidth)).toBe(true);
    const master = fs.readFileSync(path.join(dir, "ladder", "master.m3u8"),
      "utf8");
    expect(master.indexOf("r360")).toBeLessThan(master.indexOf("r720"));
  });

  it("refuses a film that is too small to ladder", async () => {
    const tiny = path.join(dir, "tiny.mp4");
    await ffmpeg(["-f", "lavfi", "-i", "testsrc2=s=320x180:r=25:d=2",
      "-pix_fmt", "yuv420p", tiny]);
    const r = await packHls(tiny, path.join(dir, "tiny-out"));
    expect(r).toMatchObject({ ok: false });
    expect(!r.ok && r.reason).toMatch(/240/);
  });
});
