import { mkdtemp, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findChromium } from "../../site-look/src/chromium";
import { HEADINGS, judge, sheet, fpsFrom } from "../src/index";

const FIX = join(import.meta.dirname, "fixture");

describe("stats", () => {
  it("turns frame gaps into rates", () => {
    const f = fpsFrom([16, 16, 16, 16, 33]);
    expect(f.mean).toBeGreaterThan(50);
    expect(f.min).toBeCloseTo(30, 0);
  });
  it("handles no frames", () => {
    expect(fpsFrom([]).mean).toBe(0);
  });
});

describe("sheet", () => {
  it("has every scoring heading, scores left empty", () => {
    const md = sheet("x", [], []);
    for (const h of HEADINGS) expect(md).toContain(`### ${h}\n`);
    expect(md).toMatch(/- Score: \n/);
  });
});

describe.skipIf(!findChromium())("judge a fixture site", () => {
  it("writes frames, numbers and a sheet; stays local", async () => {
    const out = await mkdtemp(join(tmpdir(), "judge-"));
    const pack = await judge({ dir: FIX, out, video: true, frames: 3 });
    expect(pack.runs.map((r) => r.id).sort()).toEqual(
      ["desktop-ar", "desktop-en", "phone-ar", "phone-en"]);
    for (const r of pack.runs) {
      expect(r.frames).toHaveLength(3);
      expect(r.numbers.fpsMean).toBeGreaterThan(0);
      expect(r.numbers.totalBytes).toBeGreaterThan(100);
      expect(r.numbers.glContexts).toBeGreaterThan(0);
      expect(r.numbers.glBytes).toBeGreaterThanOrEqual(12000);
      expect(r.overflowX).toBe(false);
      expect(r.video).toBeTruthy();
    }
    expect(pack.runs.find((r) => r.id === "desktop-ar")?.dirRtl).toBe(true);
    expect(pack.runs.find((r) => r.id === "desktop-en")?.dirRtl).toBe(false);
    expect(pack.forms.every((f) => f.ok)).toBe(true);
    const md = await readFile(join(out, "sheet.md"), "utf8");
    expect(md).toContain("### Arabic");
    expect((await readdir(out)).sort()).toContain("pack.json");
  });
  it("refuses a remote address", async () => {
    await expect(judge({ url: "https://example.com/", out: "x" }))
      .rejects.toThrow(/local/);
  });
});
