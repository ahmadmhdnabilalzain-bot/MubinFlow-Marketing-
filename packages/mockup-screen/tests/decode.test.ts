import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { screenDecode, screenProbe } from "../src/index";
import { recording } from "./helpers";

const dir = mkdtempSync(path.join(tmpdir(), "screen-decode-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const two = recording(dir, "two.mp4", ["red", "blue"]);

describe("reading a recording", () => {
  it("probes its picture size", async () => {
    expect(await screenProbe(two)).toEqual({ width: 270, height: 584 });
  });
  it("writes a frame for every 1/fps of it, at the clip's rate",
    async () => {
      const f = await screenDecode(two, path.join(dir, "a"), { fps: 30,
        start: 0 });
      expect(f.files.length).toBeGreaterThanOrEqual(59);
      expect(f.files.length).toBeLessThanOrEqual(61);
    });
  it("starts and stops where the trim says", async () => {
    const f = await screenDecode(two, path.join(dir, "b"), { fps: 30,
      start: 1, seconds: 0.5 });
    expect(f.files.length).toBeGreaterThanOrEqual(14);
    expect(f.files.length).toBeLessThanOrEqual(16);
  });
  it("refuses what is not there, not a video, or the wrong kind", async () => {
    await expect(screenProbe(path.join(dir, "no.mp4"))).rejects
      .toThrow(/not there/);
    const text = path.join(dir, "note.mp4");
    writeFileSync(text, "not a video");
    await expect(screenProbe(text)).rejects.toThrow(/cannot be read/);
    const gif = path.join(dir, "a.gif");
    writeFileSync(gif, "x");
    await expect(screenProbe(gif)).rejects.toThrow(/\.mp4/);
  });
  it("refuses a trim past the end", async () => {
    await expect(screenDecode(two, path.join(dir, "c"), { fps: 30,
      start: 30 })).rejects.toThrow(/no picture is left/);
  });
});
