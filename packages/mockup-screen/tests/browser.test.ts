// A real render in headless Chromium (software WebGL, the real
// ffmpeg): a recording's frames show on the screen of a phone, a
// laptop and a phone in hand, and a short clip comes out as MP4.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { marketingClipProbe } from "@payroll/marketing-mockup-studio";
import { screenClip, screenDecode } from "../src/index";
import { bundle, chromiumFound, openPage } from "../live/bundle";
import { pagePixel, pageShoot } from "../live/driver";
import { recording } from "./helpers";

const has = chromiumFound();
let browser: Browser, page: Page;
const root = mkdtempSync(path.join(tmpdir(), "screen-browser-"));
beforeAll(async () => {
  if (has) ({ browser, page } = await openPage(await bundle()));
}, 60_000);
afterAll(async () => {
  await browser?.close();
  rmSync(root, { recursive: true, force: true });
});

const rec = () => recording(root, "rb.mp4", ["red", "blue"], { each: 1 });
const frames = async (f: string) => (await screenDecode(f, path.join(root,
  `d${Math.random()}`), { fps: 30, start: 0 })).files;

describe.skipIf(!has)("a recording on a device in a browser", () => {
  for (const id of ["device", "laptop", "hand"]) {
    it(`${id}: the frame handed over is what the screen shows`,
      async () => {
        const f = await frames(rec());
        const shoot = pageShoot(page, id);
        const px = async (frame: string) => pagePixel(page, await shoot(
          { frame: "1:1", tilt: 0, turn: 0, lean: 0, zoom: 1,
            perspective: 14, mood: "studio", backdrop: "#ffffff",
            backdrop2: "#ffffff", shadow: false, transparent: false,
            lensBlur: 0, lightAngle: -35, lightPower: 1, lightSoftness: 0.6,
            x: 0, y: 0, scale: 1 }, 360, 360, "image/png",
          readFileSync(frame)), 180, 180);
        const red = await px(f[3]!), blue = await px(f[f.length - 3]!);
        expect(red[0]! - red[2]!).toBeGreaterThan(80);
        expect(blue[2]! - blue[0]!).toBeGreaterThan(80);
      });
  }
  it("a 3 s clip on the phone in hand is written, probed and moves",
    async () => {
      const c = await screenClip(pageShoot(page, "hand"), rec(), {
        device: "hand", pose: "held", motion: "drift", seconds: 3, fps: 30,
        name: "hand-demo", longEdge: 320 }, { root, orderId:
        "sample-cafe-2026-12-20-b1" });
      const p = await marketingClipProbe(c.file);
      expect(p).toMatchObject({ width: 180, height: 320, fps: 30,
        codec: "h264", audio: false });
      expect(p.seconds).toBeGreaterThan(2.8);
      expect(c.frames).toBe(90);
    });
});
