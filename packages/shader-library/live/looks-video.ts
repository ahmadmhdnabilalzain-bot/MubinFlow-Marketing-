// MP4 export of a look: every frame drawn by the real renderer in
// headless Chromium, then encoded by ffmpeg (opaque, no audio).
//   npx tsx live/looks-video.ts <lookId> <out.mp4> [--size 720]
//     [--fps 30] [--seconds 5] [--aspect 3:4] [--set key=value ...]
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync }
  from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openLooks } from "./looks-bundle";
import looks from "../src/looks/looks.json" with { type: "json" };
import type { MarketingLookRow } from "../src/looks/types";

export const SIZES = [480, 720, 1080, 1440, 2160];
export const FPS = [12, 15, 24, 30, 60];
export const SECONDS = [5, 10, 15];

export type VideoOptions = { size: number; fps: number; seconds: number;
  aspect: [number, number]; set: Record<string, string | number> };

export function checkVideoOptions(o: VideoOptions): void {
  if (!SIZES.includes(o.size)) throw new Error(`size ${o.size}`);
  if (!FPS.includes(o.fps)) throw new Error(`fps ${o.fps}`);
  if (!SECONDS.includes(o.seconds)) throw new Error(`seconds ${o.seconds}`);
}

export async function renderVideo(id: string, out: string,
  o: VideoOptions): Promise<{ frames: number; bytes: number }> {
  checkVideoOptions(o);
  const row = (looks as MarketingLookRow[]).find((l) => l.id === id);
  if (!row) throw new Error(`no such look: ${id}`);
  const h = o.size, w = Math.round(h * o.aspect[0] / o.aspect[1] / 2) * 2;
  const dir = mkdtempSync(path.join(os.tmpdir(), "look-video-"));
  const { browser, frame } = await openLooks();
  const n = o.fps * o.seconds;
  try {
    for (let i = 0; i < n; i++)
      writeFileSync(path.join(dir, `${String(i).padStart(5, "0")}.jpg`),
        await frame(row, o.set, i / o.fps, w, h, "image/jpeg"));
    mkdirSync(path.dirname(out), { recursive: true });
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate",
      String(o.fps), "-i", path.join(dir, "%05d.jpg"), "-c:v", "libx264",
      "-pix_fmt", "yuv420p", "-crf", "18", "-an", "-movflags",
      "+faststart", out]);
  } finally { await browser.close();
    rmSync(dir, { recursive: true, force: true }); }
  return { frames: n, bytes: statSync(out).size };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const flag = (k: string, d: string) => {
    const i = a.indexOf(`--${k}`); return i < 0 ? d : a[i + 1]!; };
  const set: Record<string, string | number> = {};
  a.forEach((x, i) => { if (x === "--set") {
    const [k, v] = a[i + 1]!.split("=");
    set[k!] = Number.isNaN(Number(v)) ? v! : Number(v); } });
  const [ar, br] = flag("aspect", "3:4").split(":").map(Number);
  const r = await renderVideo(a[0]!, a[1]!, { size: Number(flag("size",
    "720")), fps: Number(flag("fps", "30")), seconds: Number(flag(
    "seconds", "5")), aspect: [ar!, br!], set });
  console.log(`wrote ${a[1]} (${r.frames} frames)`);
}
