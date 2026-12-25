import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  compose, diff, formatNames, formats, makeGif, makeLoopMp4, postLoop,
  probe, renderPiece,
  sample,
} from "../src";
import { arabicLine, brand, brandAr } from "./fixtures";
import { seeker } from "./seek";

const dir = mkdtempSync(join(tmpdir(), "post-loop-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** A plain test slide: a bright left half so a loop has content. */
function slide(): string {
  const f = join(dir, "slide.png");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    "gradients=s=540x540:c0=0x2a6f6b:c1=0xd9c9a3:seed=7:d=1", "-frames:v",
    "1", f]);
  return f;
}

describe("the loop is seamless in time", () => {
  const p = postLoop(brand, { headline: "Fresh roast daily", duration: 4 });
  const at = seeker(p.anims);
  const sels = ["#bg", "#scrim", "#hl", "#pulse", "#rule"];

  it.each(sels)("leaves %s where it started", (s) => {
    const a = at(0)(s);
    const z = at(p.duration)(s);
    expect(z.opacity).toBeCloseTo(a.opacity, 4);
    if (s === "#bg") expect(z.scale).toBeCloseTo(a.scale, 4);
  });

  it("pushes in between, then back", () => {
    expect(at(2)("#bg").scale).toBeGreaterThan(1.05);
    expect(at(1)("#bg").scale).toBeGreaterThan(at(0)("#bg").scale);
  });

  it("shows the headline mid-loop and none at the ends", () => {
    expect(at(2)("#hl").opacity).toBe(1);
    expect(at(0)("#hl").opacity).toBe(0);
    expect(at(0)("#w0").opacity).toBe(0);
    expect(at(2)("#w0").opacity).toBe(1);
    expect(at(p.duration)("#hl").opacity).toBe(0);
  });

  it("needs a headline and a sane length", () => {
    expect(() => postLoop(brand, { headline: "  " })).toThrow(/headline/);
    expect(() => postLoop(brand, { headline: "x", duration: 0 }))
      .toThrow(RangeError);
  });
});

describe("Arabic reveals right to left", () => {
  const p = postLoop(brandAr, { headline: arabicLine, duration: 4 });

  it("sets the piece right to left, first word first", () => {
    expect(p.dir).toBe("rtl");
    const start = (n: number) =>
      p.anims.find((a) => a.sel === `#w${n}`)!.start;
    expect(start(0)).toBeLessThan(start(1));
    expect(compose(p, brandAr, "1:1").html).toContain('class="rtl"');
  });

  it("puts the first ink on the right half of the frame", async () => {
    const out = join(dir, "ar.mp4");
    await renderPiece(p, brandAr, { out, format: "1:1", quality: "draft" });
    const w = 64;
    const g = sample(out, 0.95, w, w);
    const half = (from: number): number => {
      let s = 0;
      for (let y = 0; y < w; y++) {
        for (let x = from; x < from + w / 2; x++) s += g[y * w + x]!;
      }
      return s;
    };
    expect(half(w / 2)).toBeGreaterThan(half(0));
  }, 120_000);
});

describe("a 4:5 loop (1080x1350)", () => {
  const p = () => postLoop(brand, { headline: "Fresh roast daily",
    accentWords: [1], image: slide(), duration: 3 });
  const mp4 = join(dir, "loop45.mp4");

  it("is a known format of the right size", () => {
    expect(formats["4:5"]).toEqual({ w: 1080, h: 1350 });
    expect(formatNames).toContain("4:5");
    const c = compose(p(), brand, "4:5");
    expect([c.width, c.height]).toEqual([1080, 1350]);
  });

  it("renders at 1080x1350 and the loop is seamless", async () => {
    await renderPiece(p(), brand, { out: mp4, format: "4:5",
      quality: "draft" });
    const info = probe(mp4);
    expect([info.width, info.height]).toEqual([1080, 1350]);
    expect(info.frames).toBe(90);
    const first = sample(mp4, 0);
    const last = sample(mp4, (info.frames - 1) / 30);
    expect(diff(first, last)).toBeLessThan(1.5);
    expect(diff(first, sample(mp4, 1.5))).toBeGreaterThan(2);
  }, 120_000);
});

describe("a rendered loop", () => {
  const img = (): string => slide();
  const p = () => postLoop(brand, { headline: "Fresh roast daily",
    accentWords: [1], image: img(), duration: 3 });
  const mp4 = join(dir, "loop.mp4");

  it("renders with its first and last frames matching", async () => {
    await renderPiece(p(), brand, { out: mp4, format: "1:1",
      quality: "draft" });
    const info = probe(mp4);
    expect(info.frames).toBe(90);
    const first = sample(mp4, 0);
    const last = sample(mp4, (info.frames - 1) / 30);
    const mid = sample(mp4, 1.5);
    expect(diff(first, last)).toBeLessThan(1.5);
    expect(diff(first, mid)).toBeGreaterThan(2);
  }, 120_000);

  it("keeps the GIF under the cap and looping", () => {
    const cap = 400_000;
    const g = makeGif(mp4, join(dir, "loop.gif"), { maxBytes: cap,
      width: 540 });
    expect(g.bytes).toBeLessThanOrEqual(cap);
    expect(statSync(g.out).size).toBe(g.bytes);
    const head = execFileSync("ffprobe", ["-v", "error", "-show_entries",
      "stream=codec_name", "-of", "csv=p=0", g.out]).toString().trim();
    expect(head).toBe("gif");
  });

  it("never goes under 30 frames a second, however tight the cap", () => {
    const loose = makeGif(mp4, join(dir, "r1.gif"), { width: 540 });
    const tight = makeGif(mp4, join(dir, "r2.gif"),
      { width: 540, maxBytes: Math.floor(loose.bytes / 2) });
    expect([loose.fps, tight.fps]).toEqual([30, 30]);
    expect(() => makeGif(mp4, join(dir, "r3.gif"), { fps: 20 }))
      .toThrow(/30 to 60/);
  });

  it("refuses a source under 30: no frame is repeated to reach it", () => {
    const slow = join(dir, "slow.mp4");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
      "testsrc=size=320x320:rate=15:duration=1", "-pix_fmt", "yuv420p",
      slow]);
    expect(() => makeGif(slow, join(dir, "slow.gif")))
      .toThrow(/15 frames a second.*never repeated/);
  });

  it("narrows the GIF until it fits, and refuses when none does", () => {
    const loose = makeGif(mp4, join(dir, "a.gif"), { width: 540 });
    const tight = makeGif(mp4, join(dir, "b.gif"),
      { width: 540, maxBytes: Math.floor(loose.bytes / 2) });
    expect(tight.attempts).toBeGreaterThan(loose.attempts);
    expect(tight.width).toBeLessThan(loose.width);
    expect(() => makeGif(mp4, join(dir, "c.gif"), { maxBytes: 100 }))
      .toThrow(RangeError);
  });

  it("makes an MP4 that plays the loop three times", () => {
    const m = makeLoopMp4(mp4, join(dir, "x3.mp4"));
    const info = probe(m.out);
    expect(m.plays).toBe(3);
    expect(info.duration).toBeCloseTo(9, 0);
    expect(info.width % 2).toBe(0);
    expect(() => makeLoopMp4(mp4, join(dir, "y.mp4"), { plays: 0 }))
      .toThrow(RangeError);
    writeFileSync(join(dir, "ok"), "");
  });
});
