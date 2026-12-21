// The live run: the five environment families through the real
// renderer in headless Chromium (software WebGL2). Per family: one
// desktop frame, a four-times-of-day strip, and a 6 second clip in
// the phone form at the phone budget, with frame time measured.
// Writes under lab/cap-map/web-a/cap-env-scenes.
import type { Page } from "playwright-core";
import { bundle, openPage } from "./bundle";
import { budgetSize } from "../src/budget";
import { FAMILY_IDS, TIME_IDS, type EnvOptions, type FamilyId }
  from "../src/types";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here,
  "../../../lab/cap-map/web-a/cap-env-scenes");
const PHONE = { w: 390, h: 844, dpr: 3 };
const FPS = 24, SECONDS = 6;
const DEFAULT_TIME: Record<FamilyId, string> = { sky: "dusk",
  coast: "noon", terrain: "dusk", interior: "night", abstract: "noon",
  city: "dusk", oasis: "dawn", arcade: "noon", ribbons: "dusk" };
type Live = Record<string, (...x: unknown[]) => unknown>;
const call = <T,>(page: Page, fn: string, ...args: unknown[]) =>
  page.evaluate(([f, a]) => (globalThis as unknown as { LIVE: Live })
    .LIVE[f as string]!(...(a as unknown[])), [fn, args] as const) as
    Promise<T>;
const save = (file: string, url: string) => writeFileSync(file,
  Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
const sha = (file: string) => createHash("sha256")
  .update(readFileSync(file)).digest("hex").slice(0, 12);
const median = (v: number[]) => [...v].sort((a, b) => a - b)[
  Math.floor(v.length / 2)]!;

async function still(page: Page, family: FamilyId, time: string) {
  const spec = { family, w: 960, h: 540, type: "image/png", progress: 0.35,
    seconds: 2, options: { time, form: "desktop" } };
  const r = await call<{ url: string; triangles: number; mean: number;
    colours: number }>(page, "frame", spec);
  const file = `${family}-${time}.png`;
  save(path.join(out, file), r.url);
  return { file, triangles: r.triangles, mean: +r.mean.toFixed(1),
    colours: r.colours, sha256: sha(path.join(out, file)) };
}

async function clip(page: Page, family: FamilyId) {
  const options: EnvOptions = { time: DEFAULT_TIME[family] as never,
    form: "phone" };
  const dir = path.join(out, `.${family}-frames`);
  mkdirSync(dir, { recursive: true });
  const size = await call<{ width: number; height: number }>(page,
    "clipOpen", { family, ...PHONE, options });
  const n = FPS * SECONDS;
  for (let i = 0; i < n; i++) save(path.join(dir, `${String(i).padStart(
    4, "0")}.jpg`), await call<string>(page, "clipFrame", i / FPS,
    i / (n - 1), "image/jpeg"));
  const triangles = await call<number>(page, "clipClose");
  const mp4 = path.join(out, `${family}-phone-6s.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate",
    String(FPS), "-i", path.join(dir, "%04d.jpg"), "-vf",
    "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-pix_fmt",
    "yuv420p", "-crf", "20", mp4]);
  rmSync(dir, { recursive: true, force: true });
  const ms = await call<number[]>(page, "timing", { family, ...PHONE,
    options }, 12);
  const probe = execFileSync("ffprobe", ["-v", "error", "-show_entries",
    "format=duration", "-of", "csv=p=0", mp4]).toString().trim();
  return { file: path.basename(mp4), canvas: `${size.width}x${size.height}`,
    pixels: size.width * size.height, frames: n, seconds: +probe,
    triangles, frameMs: +median(ms).toFixed(0), sha256: sha(mp4) };
}

async function main() {
  mkdirSync(out, { recursive: true });
  const { browser, page } = await openPage(await bundle());
  const rows = [];
  for (const family of FAMILY_IDS) {
    const frame = await still(page, family, DEFAULT_TIME[family]!);
    const times = [];
    for (const t of TIME_IDS) times.push(await still(page, family, t));
    const video = await clip(page, family);
    rows.push({ family, frame, times, video });
    console.log(JSON.stringify({ family, frame, video }));
  }
  await browser.close();
  const b = budgetSize(PHONE.w, PHONE.h, PHONE.dpr);
  writeFileSync(path.join(out, "run.json"), JSON.stringify({
    stamp: new Date().toISOString(), spendUsd: 0, phone: PHONE,
    budget: { maxPixels: 600000, canvas: `${b.width}x${b.height}` }, rows },
  null, 1) + "\n");
}
main().catch((e) => { console.error(e); process.exit(1); });
