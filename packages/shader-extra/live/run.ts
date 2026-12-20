// The live run: each extra shader, in headless Chromium (software
// WebGL2), through the real runtime; then its 12 s loop to MP4 (24 fps,
// 288 frames) and ffprobe on the file. Writes under lab/cap-map.
import type { Page } from "playwright-core";
import { bundle, openPage } from "./bundle";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here,
  "../../../lab/cap-map/web-a/cap-shader-extra");
const FPS = 24, SECONDS = 12;
const call = <T,>(page: Page, fn: string, args: unknown[]) =>
  page.evaluate(([f, a]) => (globalThis as unknown as { LIVE: Record<
    string, (...x: unknown[]) => unknown> }).LIVE[f as string]!(
    ...(a as unknown[])), [fn, args] as const) as Promise<T>;
const bytes = (url: string) =>
  Buffer.from(url.slice(url.indexOf(",") + 1), "base64");

async function loop(page: Page, id: string) {
  const tmp = path.join(out, `.${id}`);
  mkdirSync(tmp, { recursive: true });
  for (let i = 0; i < FPS * SECONDS; i++)
    writeFileSync(path.join(tmp, `${String(i).padStart(4, "0")}.jpg`),
      bytes(await call<string>(page, "frame",
        [id, i / FPS, 800, 450, "image/jpeg"])));
  const dst = path.join(out, `${id}-loop.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate",
    String(FPS), "-i", path.join(tmp, "%04d.jpg"), "-c:v", "libx264",
    "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", dst]);
  execFileSync("rm", ["-rf", tmp]);
  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error",
    "-count_frames", "-select_streams", "v:0", "-show_entries",
    "stream=codec_name,width,height,nb_read_frames:format=duration",
    "-of", "json", dst]).toString()) as {
    streams: Record<string, unknown>[]; format: { duration: string } };
  return { file: path.basename(dst), ...probe.streams[0]!,
    duration: Number(probe.format.duration),
    sha256: createHash("sha256").update(readFileSync(dst))
      .digest("hex") };
}

async function main() {
  mkdirSync(out, { recursive: true });
  const { browser, page } = await openPage(await bundle());
  const ids = await page.evaluate(() => (globalThis as unknown as {
    MF: { EXTRA_SHADERS: { id: string }[] } })
    .MF.EXTRA_SHADERS.map((s) => s.id));
  const rows: Record<string, unknown>[] = [];
  for (const id of ids) {
    const row = { id, ...await call<object>(page, "check",
      [id, 480, 270]), mp4: await loop(page, id) };
    rows.push(row); console.log(JSON.stringify(row));
  }
  await browser.close();
  writeFileSync(path.join(out, "run.json"), JSON.stringify(
    { stamp: new Date().toISOString(), spendUsd: 0, rows }, null, 1)
    + "\n");
}
main().catch((e) => { console.error(e); process.exit(1); });
