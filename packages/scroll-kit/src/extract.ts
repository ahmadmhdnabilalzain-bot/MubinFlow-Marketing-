// Frame extraction: a film in, numbered still files and a manifest
// out. Defaults follow the pack file motion-design/repo-patterns.md
// section 5 (30 fps, 1280 px wide, WebP at quality 78, numbered from
// zero), read 2026-12-10; encoder options (`-quality` 0 to 100 for
// libwebp, `-q:v` for mjpeg) from `ffmpeg -h encoder=...` of the
// installed ffmpeg 6.1, same day.
import { CLASSES, MAKER_FPS } from '../../../tools/lib/frame-rate.mjs';
import { filmSizeProblem } from "../../../org/film-sizes.mjs";
import fs from "node:fs";
import path from "node:path";
import { probe } from "./probe";
import { buildManifest } from "./manifest";
import { nodeRun, type Run } from "./run";
import { no, type Manifest, type Result } from "./types";

export type ExtractOptions = {
  source: string; outDir: string;
  fps?: number; width?: number; quality?: number;
  format?: "webp" | "jpeg"; maxFrames?: number; run?: Run;
};

const EXT = { webp: "webp", jpeg: "jpg" } as const;

/** The ffmpeg arguments, pure so a test can read them. */
export function extractArgs(o: Required<Omit<ExtractOptions, "run" |
  "maxFrames">>): string[] {
  const w = `trunc(min(${o.width},iw)/2)*2`;
  const vf = `fps=${o.fps},scale=w='${w}':h=-2:flags=lanczos`;
  const codec = o.format === "webp"
    ? ["-c:v", "libwebp", "-quality", String(o.quality)]
    : ["-c:v", "mjpeg", "-pix_fmt", "yuvj420p", "-q:v",
      String(Math.max(2, Math.round(31 - o.quality * 0.29)))];
  return ["-v", "error", "-y", "-i", o.source, "-an", "-vf", vf, ...codec,
    "-start_number", "0",
    path.join(o.outDir, `frame-%05d.${EXT[o.format]}`)];
}

function check(o: ExtractOptions): string | null {
  if (o.fps !== undefined && !(o.fps >= MAKER_FPS.min
    && o.fps <= MAKER_FPS.max)) return `fps ${MAKER_FPS.min}-${MAKER_FPS.max}`;
  if (o.width !== undefined && !(o.width >= 160)) return "width 160-1920";
  const big = o.width === undefined ? null
    : filmSizeProblem(o.width, Math.min(o.width, 1080));
  if (big) return big;
  if (o.quality !== undefined && !(o.quality >= 1 && o.quality <= 100))
    return "quality 1-100";
  return fs.existsSync(o.source) ? null : `no file ${o.source}`;
}

function clear(dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir))
    if (/^frame-\d{5}\.(webp|jpg)$/.test(f)) fs.rmSync(path.join(dir, f));
}

export async function extractFrames(o: ExtractOptions):
  Promise<Result<Manifest>> {
  const bad = check(o);
  if (bad) return no("bad-input", bad);
  const run = o.run ?? nodeRun;
  const p = await probe(o.source, run);
  if (!p.ok) return p;
  const fps = o.fps ?? CLASSES.animation.deliver;
  const expect = Math.floor(p.value.durationSec * fps);
  const cap = o.maxFrames ?? 600;
  if (expect > cap) return no("too-many-frames",
    `${expect} frames at ${fps} fps passes the ${cap} cap; lower fps`);
  clear(o.outDir);
  const args = extractArgs({ source: o.source, outDir: o.outDir, fps,
    width: o.width ?? 1280, quality: o.quality ?? 78,
    format: o.format ?? "webp" });
  const r = await run("ffmpeg", args);
  if (r.code === 127) return no("tool-missing", "ffmpeg is not installed");
  if (r.code !== 0) return no("tool-failed", `ffmpeg: ${r.err}`);
  return buildManifest({ ...o, fps, run }, p.value);
}
