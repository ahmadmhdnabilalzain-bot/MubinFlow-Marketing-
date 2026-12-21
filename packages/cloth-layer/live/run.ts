// The live run (no spend): a UAE souq photo as a shop banner on a
// cloth sheet. Four seconds at 24 fps through the real renderer, a
// pointer sweep folding it, three looks, and the real mount in Chromium
// for the reduced-motion still. Writes under lab/cap-map/web-a.
// Run: pnpm --filter @payroll/marketing-cloth-layer live
import { bundle, openPage } from "./bundle";
import { mp4Of, pngOf, rasterOf } from "./media";
import { createCloth, settle, stepCloth } from "../src/sim";
import { renderCloth } from "../src/raster";
import type {
  Look, MarketingRaster, PointerInput,
} from "../src/types";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const out = path.join(root, "lab/cap-map/web-a/cap-cloth-layer");
const PHOTO = path.join(root, "lab/cap-map/video-a/portrait.png");
const FPS = 24, SECS = 4, W = 800, H = 450;
const sheet = { cols: 41, rows: 23, width: 640, height: 360,
  pins: "top" as const, slack: 0.04, gravity: 900, iterations: 12,
  wind: { x: 20, z: 110, gust: 0.4, pace: 1.1 } };
const mean = (a: MarketingRaster, b: MarketingRaster): number => {
  let s = 0;
  for (let i = 0; i < a.data.length; i++)
    s += Math.abs(a.data[i]! - b.data[i]!);
  return s / a.data.length;
};
const sha = (f: string) => createHash("sha256")
  .update(readFileSync(path.join(out, f))).digest("hex");

/** The pointer sweeps left to right across the banner from 1 s to 3 s. */
const pointerAt = (t: number): PointerInput | undefined => {
  if (t < 1 || t > 3) return undefined;
  const k = (t - 1) / 2;
  return { x: 40 + k * 560, y: 150 + 70 * Math.sin(k * 6), vx: 280,
    vy: 70 * 6 * Math.cos(k * 6) / 2, radius: 120, push: 4 };
};

function clip(photo: MarketingRaster, look: Look): MarketingRaster[] {
  const c = createCloth(sheet), frames: MarketingRaster[] = [];
  settle(c, 2);
  for (let f = 0; f < FPS * SECS; f++) {
    const t = f / FPS;
    for (let s = 0; s < 2; s++) stepCloth(c, 1 / (FPS * 2), pointerAt(t));
    frames.push(renderCloth(c, photo, { width: W, height: H, look }, t));
  }
  return frames;
}

async function mounted(photo: MarketingRaster, reduced: boolean) {
  const { browser, page } = await openPage(await bundle(), reduced);
  const px = Array.from(photo.data, (v) => Math.round(v * 255));
  const r = await page.evaluate(([o, p, w, h]) => (globalThis as unknown as {
    LIVE: { openPicture: (...a: unknown[]) => { mode: string } } }).LIVE
    .openPicture(o, "solid", p, w, h), [{ cloth: sheet, warm: 2 }, px,
    photo.width, photo.height] as const);
  await page.mouse.move(100, 100); await page.mouse.move(400, 160);
  await page.waitForTimeout(500);
  const data = await page.evaluate(() => (globalThis as unknown as {
    LIVE: { png: () => string } }).LIVE.png());
  await browser.close();
  return { mode: r.mode, png: Buffer.from(data.split(",")[1]!, "base64") };
}

async function main() {
  mkdirSync(out, { recursive: true });
  const photo = rasterOf(PHOTO, 640, 360);
  const solid = clip(photo, "solid");
  mp4Of(solid, FPS, path.join(out, "banner-cloth.mp4"));
  for (const look of ["solid", "wireframe", "glass"] as const) {
    const f = look === "solid" ? solid : clip(photo, look);
    writeFileSync(path.join(out, `look-${look}.png`),
      pngOf(f[Math.floor(FPS * 2.2)]!));
  }
  const live = await mounted(photo, false);
  const still = await mounted(photo, true);
  writeFileSync(path.join(out, "mount-live.png"), live.png);
  writeFileSync(path.join(out, "reduced-motion-still.png"), still.png);
  const probe = execFileSync("ffprobe", ["-v", "error", "-count_frames",
    "-select_streams", "v:0", "-show_entries",
    "stream=codec_name,width,height,nb_read_frames,duration", "-of",
    "csv=p=0", path.join(out, "banner-cloth.mp4")]).toString().trim();
  const a = solid[0]!, b = solid[FPS * 2]!, c = solid[FPS * SECS - 1]!;
  const looks = ["solid", "wireframe", "glass"].map((l) => readFileSync(
    path.join(out, `look-${l}.png`)).length);
  const run = { modeLive: live.mode, modeReduced: still.mode, probe,
    frameDiff: { start_mid: mean(a, b), mid_end: mean(b, c) }, looks,
    files: ["banner-cloth.mp4", "look-solid.png", "look-wireframe.png",
      "look-glass.png", "mount-live.png", "reduced-motion-still.png"]
      .map((f) => ({ f, sha256: sha(f) })) };
  writeFileSync(path.join(out, "run.json"), JSON.stringify(run, null, 2));
  console.log(JSON.stringify(run, null, 2));
}
main();
