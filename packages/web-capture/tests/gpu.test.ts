import { chromium, type Browser, type Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../../site-look/src/chromium";
import {
  GPU_ARGS, GPU_WAIT_MS, waitCanvasDrawn,
} from "../src/gpu";
import { browserArgs } from "../src/scene";
import { site, type Site } from "./kit";

let s: Site, b: Browser;
const open = async (path: string): Promise<Page> => {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(`${s.url}${path}`);
  return p;
};

beforeAll(async () => {
  s = await site();
  const exe = findChromium();
  if (!exe) throw new Error("no Chromium was found on this machine");
  b = await chromium.launch({ executablePath: exe,
    args: ["--no-sandbox", ...GPU_ARGS] });
});
afterAll(async () => { await b.close(); await s.close(); });

describe("GPU mode flags", () => {
  it("adds software WebGL flags only when asked", () => {
    expect(browserArgs("127.0.0.1:1", { gpu: true })).toEqual(
      expect.arrayContaining(GPU_ARGS));
    expect(browserArgs("127.0.0.1:1", {})).not.toContain(GPU_ARGS[0]);
    expect(browserArgs("127.0.0.1:1", { gpu: true, lite: true }))
      .toContain("--disable-3d-apis");
  });
  it("gives a canvas time to draw: 40 seconds", () => {
    expect(GPU_WAIT_MS).toBe(40000);
  });
});

describe("waiting for a canvas to draw", () => {
  it("returns at once when the page has no stage-sized canvas", async () => {
    const p = await open("/");
    const w = await waitCanvasDrawn(p, 20000);
    expect(w.found).toBe(false);
    expect(w.waitedMs).toBeLessThan(2000);
  });
  it("says drawn once the first frame (300 ms in) has come", async () => {
    const p = await open("/gl-fast");
    const w = await waitCanvasDrawn(p, 20000);
    expect(w).toMatchObject({ found: true, drawn: true });
    expect(w.varied).toBeGreaterThan(0.5);
  });
  it("reads a canvas that drew once and was cleared by the browser",
    async () => {
      const p = await open("/gl-once");
      const w = await waitCanvasDrawn(p, 20000);
      expect(w).toMatchObject({ found: true, drawn: true });
    });
  it("says not drawn when the wait runs out on a flat canvas",
    async () => {
      const p = await open("/gl-never");
      const w = await waitCanvasDrawn(p, 3000);
      expect(w).toMatchObject({ found: true, drawn: false });
      expect(w.waitedMs).toBeGreaterThanOrEqual(3000);
    });
});
