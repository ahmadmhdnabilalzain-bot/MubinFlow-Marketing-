// The checker: small real files that pass, and that fail each rule.
import { describe, expect, it, vi } from "vitest";
import {
  checkFile, checkMeasured, getProfile, staleness,
  type DeliveryProfile,
} from "../src/index";
import { AAC, H264, make, text, tone, video } from "./kit";

// Each test encodes real files with ffmpeg (one is 2160 x 3840), which
// takes longer when other packages run beside it: a wide time limit.
vi.setConfig({ testTimeout: 60_000 });

const reel = getProfile("instagram.reel")!;
const NOW = { now: "2026-12-07", rateClass: "film" as const };
const MP4 = ["-movflags", "+faststart", "-use_editlist", "0"];

const reelFile = (size = "1080x1920", rate = 30, secs = 3,
  extra: string[] = [], hz = 48000) => make("mp4", [...video(size, rate,
  secs), ...tone(secs, hz), "-af", "loudnorm=I=-14:TP=-2:LRA=7",
  ...H264, ...AAC, "-ar", String(hz), "-shortest", ...MP4, ...extra]);

const diffs = async (f: string, p: DeliveryProfile = reel) =>
  (await checkFile(f, p, NOW)).differences;

describe("a film that meets its profile", () => {
  it("passes, with nothing measured wrongly", async () => {
    const r = await checkFile(reelFile(), reel, NOW);
    expect(r.differences).toEqual([]);
    expect(r.ok).toBe(true);
    expect(r.stale).toBeNull();
    expect(r.measured).toMatchObject({ kind: "video", format: "mp4",
      width: 1080, height: 1920, frameRate: 30, videoCodec: "h264" });
    expect(r.measured.audio).toMatchObject({ codec: "aac",
      sampleRateHz: 48000, channels: 2 });
    expect(r.measured.loudness?.integratedLufs).toBeLessThan(0);
  });
});

describe("a film that breaks a published figure", () => {
  it("is refused for a frame rate under the minimum", async () => {
    const d = await diffs(reelFile("1080x1920", 20));
    expect(d.join()).toContain("frame rate is 20 fps; the profile needs "
      + "at least 23");
  });

  it("is refused when no frame-rate class is named", async () => {
    const r = await checkFile(reelFile(), reel, { now: NOW.now });
    expect(r.differences.join()).toContain("no frame-rate class");
  });

  it("is refused at 301 MB", () => {
    const d = checkMeasured({ kind: "video", format: "mp4",
      bytes: 301_000_000, frameRate: 30 }, reel, NOW).differences;
    expect(d.join()).toContain("file is 301000000 bytes");
  });

  it("holds the frame-rate class it is given (rule 5ai)", async () => {
    const at24 = reelFile("1080x1920", 24);
    expect(await diffs(at24)).toEqual([]);
    for (const [rateClass, ok] of [["cinematic", true],
      ["animation", false]] as const) {
      const r = await checkFile(at24, reel, { ...NOW, rateClass });
      expect(r.ok, rateClass).toBe(ok);
    }
    const old = await checkFile(at24, reel,
      { ...NOW, now: "2027-03-01" });
    expect(old.warnings?.join()).toContain("read on 2026-12-23");
    expect(old.ok).toBe(true);
  });

  it("is refused for a size under the minimum", async () => {
    const d = await diffs(reelFile("640x1136"));
    expect(d.join()).toContain("size is 640 x 1136; the profile needs "
      + "at least 720");
  });

  it("is refused for a size over the largest", async () => {
    const d = await diffs(reelFile("2160x3840", 30, 1));
    expect(d.join()).toContain("allows at most 1920");
  });

  it("is refused for a shape outside the range", async () => {
    const d = await diffs(reelFile("1920x480"));
    expect(d.join()).toContain("the profile takes 9:16 to 1.91:1");
  });

  it("is refused for a film too short", async () => {
    const d = await diffs(reelFile("1080x1920", 30, 1));
    expect(d.join()).toContain("the profile needs at least 3");
  });

  it("is refused for a film too long", async () => {
    const small = { ...reel, lengthSeconds: { min: 3, max: 2 } };
    expect((await diffs(reelFile(), small)).join()).toContain(
      "allows at most 2");
  });

  it("is refused for a codec the platform does not take", async () => {
    const f = make("mp4", [...video("1080x1920", 30, 3), "-c:v", "mpeg4",
      "-an", ...MP4]);
    expect((await diffs(f)).join()).toContain("video codec is mpeg4; "
      + "the profile takes h264, hevc");
  });

  it("is refused for a file type it does not take", async () => {
    const f = make("webm", [...video("320x568", 30, 1), "-c:v",
      "libvpx", "-deadline", "realtime", "-cpu-used", "8", "-an"]);
    expect((await diffs(f)).join()).toContain("file type is webm");
  });

  it("is refused for sound above the sample rate", async () => {
    const d = await diffs(reelFile("1080x1920", 30, 3, [], 96000));
    expect(d.join()).toContain("sample rate is 96000 Hz; the profile "
      + "allows at most 48000");
  });

  it("is refused for sound in the wrong codec", async () => {
    const f = make("mp4", [...video("1080x1920", 30, 3), ...tone(3),
      ...H264, "-c:a", "libmp3lame", "-shortest", ...MP4]);
    expect((await diffs(f)).join()).toContain("audio codec is mp3");
  });

  it("is refused for an index after the media data", async () => {
    const f = make("mp4", [...video("1080x1920", 30, 3), ...tone(3),
      ...H264, ...AAC, "-shortest"]);
    expect((await diffs(f)).join()).toContain("index (moov) is after");
  });

  it("is refused for a file over its weight", async () => {
    const small = { ...reel, fileBytes: { max: 1000 } };
    expect((await diffs(reelFile(), small)).join()).toContain(
      "file is");
  });

  it("says a silent film lacks the sound a profile asks for",
    async () => {
      const f = make("mp4", [...video("1080x1920", 30, 3), ...H264, "-an",
        ...MP4]);
      const r = await checkFile(f, getProfile("facebook.reel")!, NOW);
      expect(r.advice.join()).toContain("has no sound");
    });
});

describe("advice is not refusal", () => {
  it("says a film is not at the size to deliver, and passes", async () => {
    const r = await checkFile(reelFile("720x1280"), reel, NOW);
    expect(r.ok).toBe(true);
    expect(r.advice.join()).toContain("the size to deliver is 1080 x 1920");
  });

  it("refuses a file louder than the target, advice or not", async () => {
    const loud = make("mp4", [...video("1080x1920", 30, 3), "-f", "lavfi",
      "-i", "sine=frequency=440:duration=3", "-af", "volume=7",
      ...H264, ...AAC, "-shortest", ...MP4]);
    const r = await checkFile(loud, reel, NOW);
    expect(r.ok).toBe(false);
    expect(r.differences.join()).toMatch(/louder than the target of -14/);
    expect(r.differences.join()).toContain("(a judgement)");
  });

  it("refuses a file too quiet: -29 LUFS against a -14 target",
    async () => {
      const quiet = make("mp4", [...video("1080x1920", 30, 3), "-f",
        "lavfi", "-i", "sine=frequency=440:duration=3", "-af",
        "loudnorm=I=-29:TP=-9:LRA=7", ...H264, ...AAC, "-shortest",
        ...MP4]);
      const r = await checkFile(quiet, reel, NOW);
      expect(r.measured.loudness!.integratedLufs).toBeLessThan(-26);
      expect(r.ok).toBe(false);
      expect(r.differences.join()).toMatch(/quieter than the target of -14/);
      expect(r.differences.join()).toContain("EBU R 128");
    });

  it("passes a file at the target", async () => {
    const right = make("mp4", [...video("1080x1920", 30, 3), "-f", "lavfi",
      "-i", "sine=frequency=440:duration=3", "-af",
      "loudnorm=I=-14:TP=-2:LRA=7", ...H264, ...AAC, "-shortest", ...MP4]);
    const r = await checkFile(right, reel, NOW);
    expect(r.differences.filter((d) => /LUFS/.test(d))).toEqual([]);
  });

  it("refuses on loudness where the platform published it", async () => {
    const strict: DeliveryProfile = { ...reel, facts: { ...reel.facts,
      loudness: { status: "published", src: "ig-api" } } };
    const f = make("mp4", [...video("1080x1920", 30, 3), "-f", "lavfi",
      "-i", "sine=frequency=440:duration=3", "-af", "volume=0.9",
      ...H264, ...AAC, "-shortest", ...MP4]);
    expect((await diffs(f, strict)).join()).toContain("LUFS");
  });
});

describe("pictures and documents", () => {
  const feed = getProfile("instagram.feed-image")!;
  const pic = (size: string, ext: string, extra: string[] = []) =>
    make(ext, ["-f", "lavfi", "-i", `testsrc=size=${size}:rate=1`,
      "-frames:v", "1", ...extra]);

  it("passes a picture at its size", async () => {
    const r = await checkFile(pic("1080x1350", "jpg"), feed, NOW);
    expect(r.differences).toEqual([]);
    expect(r.measured).toMatchObject({ kind: "image", format: "jpg" });
  });

  it("refuses a picture too wide, too tall, or in a PNG", async () => {
    expect((await diffs(pic("2000x2500", "jpg"), feed)).join())
      .toContain("allows at most 1440");
    expect((await diffs(pic("1080x1350", "png"), feed)).join())
      .toContain("file type is png");
    expect((await diffs(pic("1080x300", "jpg"), feed)).join())
      .toContain("4:5 to 1.91:1");
  });

  it("refuses a picture where a film is wanted", async () => {
    expect((await diffs(pic("1080x1350", "jpg"), reel)).join())
      .toContain("the file is a image; the profile is for a video");
  });

  it("counts the pages of a document", async () => {
    const doc = getProfile("linkedin.document")!;
    const pdf = (n: number) => text(`d${n}.pdf`, "%PDF-1.4\n"
      + "<< /Type /Page >>\n".repeat(n));
    expect((await diffs(pdf(10), doc))).toEqual([]);
    expect((await diffs(pdf(301), doc)).join()).toContain(
      "document is 301 pages; the profile allows at most 300");
  });

  it("refuses a file that is not media", async () => {
    const r = await checkFile(text("x.txt", "words"), reel, NOW)
      .catch(() => null);
    expect(r === null || !r.ok).toBe(true);
  });
});

describe("a profile read long ago", () => {
  it("says so, and gives the day and the limit", () => {
    const s = staleness(reel, { now: "2027-06-30" });
    expect(s?.message).toContain("read on 2026-12-06");
    expect(s?.ageDays).toBe(206);
    expect(s?.maxAgeDays).toBe(180);
  });

  it("holds a paid profile to 90 days, and obeys the option", () => {
    const ad = getProfile("meta-ads.instagram-reel")!;
    expect(staleness(ad, { now: "2027-03-20" })).not.toBeNull();
    expect(staleness(ad, { now: "2027-03-20", maxAgeDays: 200 }))
      .toBeNull();
    expect(staleness(reel, NOW)).toBeNull();
  });

  it("puts the warning in the answer, not in the verdict", async () => {
    const r = await checkFile(reelFile(), reel,
      { ...NOW, now: "2027-12-01" });
    expect(r.stale?.ageDays).toBeGreaterThan(180);
    expect(r.ok).toBe(true);
  });
});
