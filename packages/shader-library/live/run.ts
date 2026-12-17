// The live run: every shader, in headless Chromium (software WebGL2),
// through the real runtime. Checks it renders, is not blank, moves;
// makes the cover (webp) and the 12 s loop (mp4, kept out of git).
import type { Page } from "playwright-core";
import { bundle, openPage } from "./bundle";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync }
  from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "../../../lab/w-shader-library");
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const want = (f: string) => process.argv.includes(`--${f}`)
  || !process.argv.some((a) => ["--check", "--covers", "--loops"]
    .includes(a));
const call = <T,>(page: Page, fn: string, args: unknown[]) =>
  page.evaluate(([f, a]) => (globalThis as unknown as { LIVE: Record<
    string, (...x: unknown[]) => unknown> }).LIVE[f as string]!(
    ...(a as unknown[])), [fn, args] as const) as Promise<T>;

const bytes = (url: string) =>
  Buffer.from(url.slice(url.indexOf(",") + 1), "base64");

async function cover(page: Page, id: string, at: number) {
  const png = bytes(await call<string>(page, "frame",
    [id, at, 1280, 720, "image/png"]));
  const dir = path.join(out, "covers"); mkdirSync(dir, { recursive: true });
  const tmp = path.join(dir, `${id}.png`);
  writeFileSync(tmp, png);
  const dst = path.join(dir, `${id}.webp`);
  execFileSync("convert", [tmp, "-quality", "78", dst]);
  execFileSync("rm", [tmp]);
  return readFileSync(dst).length;
}

async function loop(page: Page, id: string) {
  const dir = path.join(out, "loops"); mkdirSync(dir, { recursive: true });
  const tmp = path.join(dir, `.${id}`); mkdirSync(tmp, { recursive: true });
  const FPS = 24, N = FPS * 12;
  for (let i = 0; i < N; i++) {
    const url = await call<string>(page, "frame",
      [id, i / FPS, 800, 450, "image/jpeg"]);
    writeFileSync(path.join(tmp, `${String(i).padStart(4, "0")}.jpg`),
      bytes(url));
  }
  const dst = path.join(dir, `${id}-loop.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate",
    String(FPS), "-i", path.join(tmp, "%04d.jpg"), "-c:v", "libx264",
    "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart",
    dst]);
  execFileSync("rm", ["-rf", tmp]);
  return createHash("sha256").update(readFileSync(dst)).digest("hex");
}

async function main() {
  const { browser, page } = await openPage(await bundle());
  const ids = await page.evaluate(() => (globalThis as unknown as {
    MF: { MARKETING_SHADERS: { id: string; stillAt: number }[] } })
    .MF.MARKETING_SHADERS.map((s) => [s.id, s.stillAt] as const));
  const rows: Record<string, unknown>[] = [];
  const shaFile = path.join(out, "loops.sha256.json");
  const shas: Record<string, string> = existsSync(shaFile)
    ? JSON.parse(readFileSync(shaFile, "utf8")) : {};
  for (const [id, at] of ids) {
    if (only.length && !only.includes(id)) continue;
    const row: Record<string, unknown> = { id };
    if (want("check")) Object.assign(row,
      await call<Record<string, unknown>>(page, "check", [id, 480, 270]));
    if (want("covers")) row["coverBytes"] = await cover(page, id, at);
    if (want("loops")) shas[`${id}-loop.mp4`] = await loop(page, id);
    rows.push(row); console.log(JSON.stringify(row));
  }
  await browser.close();
  mkdirSync(out, { recursive: true });
  const stamp = new Date().toISOString();
  if (want("check")) writeFileSync(path.join(out, "check.json"),
    JSON.stringify({ stamp, rows }, null, 1) + "\n");
  if (want("loops")) writeFileSync(shaFile,
    JSON.stringify(shas, null, 1) + "\n");
}
main().catch((e) => { console.error(e); process.exit(1); });
