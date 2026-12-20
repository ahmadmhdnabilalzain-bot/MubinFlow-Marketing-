// The clip driver with a stand-in painter (no browser): which
// recording frame reaches the painter at each clip frame, what a
// clip may and may not be, and that a refused clip leaves no file.
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { marketingClipProbe, marketingClipPath }
  from "@payroll/marketing-mockup-studio";
import { screenClip, screenClipSize, type ScreenClipSpec, type ScreenShoot }
  from "../src/index";
import { png, recording } from "./helpers";

const root = mkdtempSync(path.join(tmpdir(), "screen-orders-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const rec = recording(root, "rb.mp4", ["red", "blue"], { each: 1 });
let n = 0;
const order = () => ({ root, orderId: `sample-cafe-2026-12-20-${++n}` });
const S = (o: Partial<ScreenClipSpec> = {}): ScreenClipSpec => (
  { device: "device", seconds: 3, fps: 30, name: "demo", longEdge: 320, ...o });

const hashes: string[] = [];
const shoot: ScreenShoot = async (_s, w, h, _t, frame) => {
  hashes.push(createHash("md5").update(frame).digest("hex"));
  return png(w, h, 90 + (hashes.length % 50));
};

describe("a screen clip", () => {
  it("sends the painter one recording frame per clip frame, in order",
    async () => {
      hashes.length = 0;
      const c = await screenClip(shoot, rec, S({ end: "hold" }), order());
      expect(hashes).toHaveLength(90);
      expect(c.frames).toBe(90);
      expect(hashes[0]).not.toBe(hashes[45]);
      expect(hashes[60]).toBe(hashes[89]);
      expect(c.sourceFrames).toBeGreaterThanOrEqual(59);
    });
  it("loops the recording when it is shorter than the clip", async () => {
    hashes.length = 0;
    const c = await screenClip(shoot, rec, S({ end: "loop" }), order());
    const k = c.sourceFrames;
    expect(hashes[0]).toBe(hashes[k]);
    expect(hashes[10]).toBe(hashes[k + 10]);
  });
  it("plays faster at speed 2 and honours the trim", async () => {
    hashes.length = 0;
    await screenClip(shoot, rec, S({ end: "hold", speed: 2 }), order());
    expect(hashes[0]).not.toBe(hashes[30]);
    expect(hashes[30]).toBe(hashes[89]);
    hashes.length = 0;
    await screenClip(shoot, rec, S({ end: "hold", trim: { start: 1 } }),
      order());
    expect(new Set(hashes).size).toBeLessThan(40);
  });
  it("writes an H.264 file at the asked size, inside the order folder",
    async () => {
      const o = order();
      const c = await screenClip(shoot, rec, S({ motion: "drift" }), o);
      const p = await marketingClipProbe(c.file);
      expect(p).toMatchObject({ ...screenClipSize("9:16", 320), fps: 30,
        codec: "h264", audio: false });
      expect(c.file).toBe(marketingClipPath(o, "demo"));
      expect(c.file.startsWith(path.join(root, o.orderId))).toBe(true);
    });
  it("refuses, and leaves no file, when the painter's size is wrong",
    async () => {
      const o = order();
      const bad: ScreenShoot = async (_s, w, h) => png(w + 2, h, 100);
      await expect(screenClip(bad, rec, S(), o)).rejects
        .toThrow(/clip refused/);
      expect(existsSync(marketingClipPath(o, "demo"))).toBe(false);
    });
  it("refuses a clip over the size budget, and a name taken twice",
    async () => {
      const o = order();
      await expect(screenClip(shoot, rec, S({ maxBytes: 1000 }), o))
        .rejects.toThrow(/over the/);
      await screenClip(shoot, rec, S(), o);
      await expect(screenClip(shoot, rec, S(), o)).rejects
        .toThrow(/already has that clip/);
    });
  it("refuses a bad request before it decodes anything", async () => {
    hashes.length = 0;
    await expect(screenClip(shoot, rec, S({ device: "credit-card" }),
      order())).rejects.toThrow(/no screen/);
    await expect(screenClip(shoot, rec, S({ name: "../x" }), order()))
      .rejects.toThrow(/lower-case/);
    await expect(screenClip(shoot, rec, S(), { root, orderId: "BAD ID" }))
      .rejects.toThrow(/order/);
    expect(hashes).toHaveLength(0);
  });
});
