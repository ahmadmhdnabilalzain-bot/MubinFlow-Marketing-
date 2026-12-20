// The clip: a 1080p video from a keyframe path, held to a budget and
// delivered to its own order only. Frames are small hand-made PNGs
// (no model, no browser); ffmpeg and ffprobe are the real ones.
import { deflateSync, crc32 } from "node:zlib";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { marketingClip, marketingClipCheck, marketingClipPath,
  marketingClipProbe, marketingClipSize, marketingMotion, marketingDefaults,
  type MarketingSettings, type Shoot } from "../src/index";

const chunk = (t: string, d: Buffer) => {
  const b = Buffer.concat([Buffer.from(t), d]);
  const n = Buffer.alloc(4); n.writeUInt32BE(d.length);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc32(b));
  return Buffer.concat([n, b, c]);
};
/** A plain PNG whose grey follows `turn`, so frames differ. */
function png(w: number, h: number, grey: number): Buffer {
  const row = Buffer.alloc(1 + w * 3, grey); row[0] = 0;
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4);
  head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(Buffer.concat(Array(h).fill(row)))),
    chunk("IEND", Buffer.alloc(0))]);
}

const seen: MarketingSettings[] = [];
const shoot: Shoot = async (s, w, h) => {
  seen.push(s);
  return png(w, h, 80 + Math.round((Number(s["turn"]) + 180) / 3));
};

const root = mkdtempSync(path.join(tmpdir(), "mockup-orders-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const order = (id = "sample-cafe-2026-12-20-45d") => ({ root, orderId: id });
const spec = { path: "orbit", seconds: 3, fps: 30, name: "orbit-wide" } as
  const;

describe("clip size", () => {
  it("is 1080 on the short edge for each fixed frame", () => {
    expect(marketingClipSize("16:9")).toEqual({ width: 1920, height: 1080 });
    expect(marketingClipSize("9:16")).toEqual({ width: 1080, height: 1920 });
    expect(marketingClipSize("4:5")).toEqual({ width: 1080, height: 1350 });
    expect(marketingClipSize("1:1")).toEqual({ width: 1080, height: 1080 });
    expect(() => marketingClipSize("fill")).toThrow(/fixed frame/);
  });
});

describe("a 1080p clip from a keyframe path", () => {
  it("renders a preset: size, rate, length, bytes, no sound", async () => {
    seen.length = 0;
    const c = await marketingClip(shoot, { frame: "16:9" }, spec, order());
    const p = await marketingClipProbe(c.file);
    expect(p).toMatchObject({ width: 1920, height: 1080, fps: 30,
      codec: "h264", audio: false });
    expect(p.seconds).toBeGreaterThan(2.8);
    expect(p.seconds).toBeLessThan(3.2);
    expect(c.frames).toBe(90);
    expect(c.bytes).toBeLessThan(30 * 1024 * 1024);
    expect(c.file).toBe(path.join(root, "sample-cafe-2026-12-20-45d",
      "mockups", "orbit-wide.mp4"));
  }, 120_000);
  it("follows the path: the turn moves across the frames", () => {
    const turns = seen.map((s) => Number(s["turn"]));
    const want = marketingMotion("orbit", { ...marketingDefaults(),
      frame: "16:9" }, 3);
    expect(turns[0]).toBeCloseTo(want.keys[0]!.values.turn!, 5);
    expect(turns.at(-1)!).toBeGreaterThan(turns[0]! + 70);
  });
  it("takes a timeline of its own, and a vertical frame", async () => {
    const line = marketingMotion("push-in", marketingDefaults(), 3);
    const c = await marketingClip(shoot, { frame: "9:16" }, { ...spec,
      path: line, name: "push-in-tall" }, order());
    expect([c.width, c.height]).toEqual([1080, 1920]);
  }, 120_000);
});

describe("the budget", () => {
  const none = (id: string) => path.join(root, id);
  it("refuses a length, rate or size outside it", async () => {
    const o = order("sample-cafe-budget");
    for (const bad of [{ seconds: 2 }, { seconds: 16 }, { fps: 24 },
      { maxBytes: 999_999_999 }]) {
      await expect(marketingClip(shoot, {}, { ...spec, ...bad } as never, o))
        .rejects.toThrow(/mockup-studio/);
    }
    expect(existsSync(none("sample-cafe-budget"))).toBe(false);
  });
  it("refuses a clip over its bytes and delivers nothing", async () => {
    const o = order("sample-cafe-small");
    await expect(marketingClip(shoot, { frame: "1:1" }, { ...spec,
      name: "tiny", maxBytes: 500 }, o)).rejects.toThrow(/KB budget/);
    expect(existsSync(none("sample-cafe-small"))).toBe(false);
  }, 120_000);
  it("says each fault in plain words", () => {
    const p = { width: 1280, height: 720, fps: 24, seconds: 9, bytes: 5e7,
      codec: "vp9", audio: true };
    const bad = marketingClipCheck(p, { width: 1920, height: 1080, fps: 30,
      seconds: 3, maxBytes: 3e7 });
    expect(bad).toHaveLength(6);
    expect(bad.join(" ")).toMatch(/1280x720.*24 fps.*9\.0 s.*budget/);
  });
  it("leaves no staging folder behind", () => {
    const left = readdirSync(tmpdir()).filter((f) =>
      f.startsWith("mockup-clip-"));
    expect(left).toEqual([]);
  });
});

describe("delivered to the client's order only", () => {
  it("accepts only an order's own folder", () => {
    for (const id of ["../other", "Sample", "a/b", "", "x"]) {
      expect(() => marketingClipPath({ root, orderId: id }, "a"))
        .toThrow(/order/);
    }
    for (const n of ["../a", "A", "a/b", "", "a.mp4"]) {
      expect(() => marketingClipPath(order(), n)).toThrow(/name/);
    }
    expect(marketingClipPath(order(), "a").startsWith(path.join(root,
      "sample-cafe-2026-12-20-45d") + path.sep)).toBe(true);
  });
  it("never overwrites a clip already delivered", async () => {
    await expect(marketingClip(shoot, { frame: "16:9" }, spec, order()))
      .rejects.toThrow(/already has a clip/);
  });
  it("writes under the order folder and nowhere else in the root", () => {
    expect(readdirSync(root).sort()).toEqual(["sample-cafe-2026-12-20-45d"]);
  });
});
