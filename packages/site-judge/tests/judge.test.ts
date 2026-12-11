import { mkdtemp, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findChromium } from "../../site-look/src/chromium";
import { HEADINGS, judge, sheet, fpsFrom, inpFrom, pageUrl, splitArgs }
  from "../src/index";
import { fromCaller, startDir } from "../src/paths";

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

describe("inp", () => {
  it("reports worst and 75th percentile", () => {
    const r = inpFrom([20, 40, 60, 200], 6);
    expect(r.worst).toBe(200);
    expect(r.p75).toBe(200);
    expect(r.count).toBe(6);
  });
  it("is 0 when nothing passed the threshold, null when undriven", () => {
    expect(inpFrom([], 4).worst).toBe(0);
    expect(inpFrom([], 0).worst).toBeNull();
  });
});

describe("pageUrl", () => {
  const o = { param: "lang" };
  it("keeps the query switch for Arabic by default", () => {
    expect(pageUrl("http://x:1/", "/", "ar", o)).toBe("http://x:1/?lang=ar");
    expect(pageUrl("http://x:1/", "/book", "en", o))
      .toBe("http://x:1/book");
  });
  it("puts Arabic under its own path", () => {
    const a = { ...o, arPath: "/ar" };
    expect(pageUrl("http://x:1/", "/", "ar", a)).toBe("http://x:1/ar/");
    expect(pageUrl("http://x:1/", "/book", "ar", a))
      .toBe("http://x:1/ar/book");
    expect(pageUrl("http://x:1/", "/book", "en", a))
      .toBe("http://x:1/book");
  });
});

describe("splitArgs", () => {
  it("splits on spaces and keeps quoted values whole", () => {
    expect(splitArgs("--enable-unsafe-webgpu --use-vulkan=swiftshader"))
      .toEqual(["--enable-unsafe-webgpu", "--use-vulkan=swiftshader"]);
    expect(splitArgs('--a="b c" --d')).toEqual(["--a=b c", "--d"]);
    expect(splitArgs(undefined)).toEqual([]);
    expect(splitArgs("   ")).toEqual([]);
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
  it("judges pages, an Arabic path and a throttled phone", async () => {
    const out = await mkdtemp(join(tmpdir(), "judge-"));
    const pack = await judge({ dir: FIX, out, video: false, frames: 2,
      pages: ["/", "/more"], arPath: "/ar", throttle: true });
    expect(pack.runs.map((r) => r.id).sort()).toEqual([
      "desktop-ar", "desktop-ar-more", "desktop-en", "desktop-en-more",
      "phone-ar", "phone-ar-more", "phone-en", "phone-en-more"]);
    expect(pack.runs.find((r) => r.id === "desktop-ar-more")?.dirRtl)
      .toBe(true);
    expect(pack.throttled).toHaveLength(4);
    for (const t of pack.throttled) {
      const base = pack.runs.find((r) => r.viewport === "phone"
        && r.locale === t.locale && r.page === t.page);
      expect(t.numbers.lcpMs).toBeGreaterThan(0);
      expect(t.numbers.inpWorstMs).not.toBeNull();
      expect(t.numbers.lcpMs as number)
        .toBeGreaterThan(base?.numbers.lcpMs as number);
    }
    for (const r of pack.runs)
      expect(r.numbers.interactions).toBeGreaterThan(0);
    const md = await readFile(join(out, "sheet.md"), "utf8");
    expect(md).toContain("## Phone, throttled");
    expect(md).toContain("INP");
  });
  it("writes frames, numbers and a sheet; stays local", async () => {
    const out = await mkdtemp(join(tmpdir(), "judge-"));
    const pack = await judge({ dir: FIX, out, video: true, frames: 3,
      throttle: false });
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
  it("passes browser arguments and counts WebGPU bytes", async () => {
    const out = await mkdtemp(join(tmpdir(), "judge-"));
    const pack = await judge({ dir: FIX, out, video: false, frames: 2,
      throttle: false, viewports: ["desktop"], locales: ["en"],
      chromiumArgs: ["--window-size=801,602"] });
    expect(pack.runs[0]?.numbers.gpuBytes).toBe(0);
    expect(await readFile(join(out, "sheet.md"), "utf8"))
      .toContain("WebGPU bytes");
  });
  it("refuses a remote address", async () => {
    await expect(judge({ url: "https://example.com/", out: "x" }))
      .rejects.toThrow(/local/);
  });
});

describe("caller paths", () => {
  it("resolves against INIT_CWD, else the process folder", () => {
    expect(startDir({ INIT_CWD: "/work" }, "/pkg")).toBe("/work");
    expect(startDir({}, "/pkg")).toBe("/pkg");
    expect(fromCaller("out/x", { INIT_CWD: "/work" }, "/pkg"))
      .toBe("/work/out/x");
    expect(fromCaller("/abs/y", { INIT_CWD: "/work" }, "/pkg"))
      .toBe("/abs/y");
  });
});
