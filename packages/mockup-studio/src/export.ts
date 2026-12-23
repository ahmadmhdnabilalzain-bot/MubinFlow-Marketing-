// Exports: PNG, JPG, MP4 (frames through ffmpeg) and an HTML embed.
// `shoot` is given in: the browser page that paints one picture.
import { rgbTo709 } from "../../../tools/lib/rec709.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
import { marketingExportSize, marketingNormalise,
  type MarketingSettings } from "./controls";
import { marketingFrameTimes, marketingSample, type MarketingTimeline }
  from "./keyframes";

export type Shoot = (settings: MarketingSettings, width: number,
  height: number, type: string) => Promise<Buffer>;

export async function marketingExportImage(shoot: Shoot, raw:
  Record<string, unknown>, format: "png" | "jpg"): Promise<Buffer> {
  const s = marketingNormalise(raw);
  if (format === "jpg" && s["transparent"] === true) {
    throw new Error("mockup-studio: a JPG has no transparency");
  }
  const { width, height } = marketingExportSize(s["frame"] as never,
    Number(s["scale"]));
  return shoot(s, width, height, format === "png" ? "image/png"
    : "image/jpeg");
}

const run = (args: string[]) => new Promise<void>((ok, bad) => {
  const p = spawn("ffmpeg", args, { stdio: "ignore" });
  p.on("error", bad);
  p.on("close", (c) => c === 0 ? ok() : bad(new Error(`ffmpeg ${c}`)));
});

/** H.264, no audio, long edge at most 1920, 30 or 60 fps. */
export async function marketingExportVideo(shoot: Shoot, raw:
  Record<string, unknown>, line: MarketingTimeline, o: { out: string;
  dir: string; fps: 30 | 60; seconds: number; longEdge?: number }):
  Promise<number> {
  const s = marketingNormalise(raw);
  const long = Math.min(1920, o.longEdge ?? 1920);
  const k = long / Math.max(...Object.values(marketingExportSize(
    s["frame"] as never, 1)));
  const sz = marketingExportSize(s["frame"] as never, 1);
  const w = Math.round(sz.width * k / 2) * 2;
  const h = Math.round(sz.height * k / 2) * 2;
  mkdirSync(o.dir, { recursive: true });
  const times = marketingFrameTimes(o.seconds, o.fps);
  for (const [i, t] of times.entries()) {
    const png = await shoot(marketingSample(line, s, t), w, h, "image/png");
    writeFileSync(path.join(o.dir, `f${String(i + 1).padStart(5, "0")}.png`),
      png);
  }
  await run(["-y", "-framerate", String(o.fps), "-i",
    path.join(o.dir, "f%05d.png"), "-an", "-vf", rgbTo709(), "-c:v",
      "libx264", "-pix_fmt",
    "yuv420p", "-crf", "18", "-movflags", "+faststart", o.out]);
  return times.length;
}

/** One self-contained page: the bundled studio, the model, the
 * settings, and drag to turn. */
export function marketingExportEmbed(bundleJs: string, id: string,
  raw: Record<string, unknown>): string {
  const s = JSON.stringify(marketingNormalise(raw));
  return `<!doctype html><meta charset="utf-8"><title>${id}</title>`
    + "<style>html,body{margin:0;height:100%;background:transparent}"
    + "canvas{width:100%;height:100%;display:block;touch-action:none}"
    + `</style><div id="m" style="height:100%"></div><script>${
      bundleJs.replace(/<\/script/g, "<\\/script")}</script><script>`
    + `MOCKUP.embed(document.getElementById("m"),${JSON.stringify(id)},${s})`
    + "</script>";
}
