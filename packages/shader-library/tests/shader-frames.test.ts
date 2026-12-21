// The frames an order asks of a liquid shader: written numbered for the
// studio, every one drawn, the clip moves, and a bad ask is refused in
// words before any browser opens.
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LIQUID_SHADERS } from "../src/shaders/liquid";
import { chromiumFound } from "../live/bundle";
import { checkFrameOptions, renderShaderFrames } from "../live/shader-frames";

const o = { width: 96, height: 160, fps: 6, seconds: 1 };
const has = chromiumFound();

describe("shader frames for an order", () => {
  it("refuses a bad size, rate or length in words", () => {
    expect(() => checkFrameOptions({ ...o, width: 0 })).toThrow(/size/);
    expect(() => checkFrameOptions({ ...o, fps: 90 })).toThrow(/fps/);
    expect(() => checkFrameOptions({ ...o, seconds: 30 })).toThrow(/seconds/);
  });
  it.skipIf(!has)("refuses a shader that is not in the library", async () => {
    const d = mkdtempSync(path.join(tmpdir(), "sf-"));
    await expect(renderShaderFrames("no-such", d, o)).rejects.toThrow(
      /no such shader: no-such/);
  }, 60_000);
  it.skipIf(!has)("writes every frame, numbered from 00001, moving",
    async () => {
      const d = mkdtempSync(path.join(tmpdir(), "sf-"));
      const id = LIQUID_SHADERS[0]!.id;
      expect(await renderShaderFrames(id, d, o)).toBe(6);
      const files = readdirSync(d).sort();
      expect(files).toEqual(["00001.jpg", "00002.jpg", "00003.jpg",
        "00004.jpg", "00005.jpg", "00006.jpg"]);
      const a = readFileSync(path.join(d, files[0]!));
      const b = readFileSync(path.join(d, files[5]!));
      expect(a.length).toBeGreaterThan(500);
      expect(a.equals(b)).toBe(false);
    }, 90_000);
});
