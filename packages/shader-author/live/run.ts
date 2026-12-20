// The live run: three briefs end to end on the recorded stand-in,
// through our own author path (parse, check, compile, render, judge)
// in headless Chromium with software WebGL2. Each accepted shader is
// drawn as a 12 s loop (12 frames a second), encoded to MP4, probed
// with ffprobe and filed with its sources and numbers under
// lab/cap-map/web-a/cap-shader-author, and the proof text is written
// to docs/verification/cap-shader-author.txt. No model call, no spend.
import type { Page } from "playwright-core";
import { bundle, openPage } from "./bundle";
import { authorShader, recordedModel, LOOP_SECONDS, type Authored,
  type Checker, type ShaderBrief } from "../src";
import { BRIEFS } from "../recordings/briefs";
import { REPLIES } from "../recordings/replies";
import { proofText, type Row } from "./proof";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const out = path.join(root, "lab/cap-map/web-a/cap-shader-author");
const FPS = 12;
const SIZE = { w: 480, h: 270 };

const call = <T,>(page: Page, fn: string, args: unknown[]) =>
  page.evaluate(([f, a]) => (globalThis as unknown as { LIVE: Record<
    string, (...x: unknown[]) => unknown> }).LIVE[f as string]!(
    ...(a as unknown[])), [fn, args] as const) as Promise<T>;

const save = (file: string, url: string) => writeFileSync(file,
  Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));

function probe(file: string) {
  const j = JSON.parse(execFileSync("ffprobe", ["-v", "error",
    "-count_frames", "-select_streams", "v:0", "-show_entries",
    "stream=nb_read_frames,width,height,codec_name:format=duration",
    "-of", "json", file]).toString());
  return { frames: Number(j.streams[0].nb_read_frames),
    size: `${j.streams[0].width}x${j.streams[0].height}`,
    codec: j.streams[0].codec_name as string,
    seconds: Number(j.format.duration) };
}

async function film(page: Page, brief: ShaderBrief, a: Authored,
  dir: string) {
  const n = FPS * LOOP_SECONDS, tmp = path.join(dir, ".f");
  mkdirSync(tmp, { recursive: true });
  const spec = { passes: a.passes, controls: brief.controls, ...SIZE,
    colours: brief.colours };
  for (let i = 0; i < n; i += 36) {
    const fr = Array.from({ length: Math.min(36, n - i) },
      (_, k) => (i + k) / n);
    const urls = await call<string[]>(page, "strip", [spec, fr,
      "image/jpeg"]);
    urls.forEach((u, k) => save(path.join(tmp,
      `${String(i + k).padStart(4, "0")}.jpg`), u));
  }
  const mp4 = path.join(dir, "loop.mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate",
    String(FPS), "-i", path.join(tmp, "%04d.jpg"), "-c:v", "libx264",
    "-pix_fmt", "yuv420p", "-crf", "20", mp4]);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate",
    String(FPS), "-i", path.join(tmp, "%04d.jpg"), "-vf",
    `select='not(mod(n\\,24))',scale=320:-1,tile=6x1`, "-frames:v", "1",
    path.join(dir, "strip.jpg")]);
  rmSync(tmp, { recursive: true });
  return probe(mp4);
}

async function one(page: Page, brief: ShaderBrief, check: Checker) {
  const dir = path.join(out, brief.id);
  mkdirSync(dir, { recursive: true });
  const a = await authorShader(brief, recordedModel(REPLIES),
    { checker: check });
  if (!a.ok) return { brief, a, video: null } satisfies Row;
  a.passes.forEach((p, i) => writeFileSync(path.join(dir,
    `pass${i + 1}-${p.name}.frag`), p.source));
  return { brief, a, video: await film(page, brief, a, dir) };
}

async function main() {
  mkdirSync(out, { recursive: true });
  const { browser, page } = await openPage(await bundle());
  const check: Checker = (passes, brief) => call(page, "inspect",
    [{ passes, controls: brief.controls, w: 320, h: 180,
      colours: brief.colours }]);
  const rows: Row[] = [];
  for (const b of BRIEFS) rows.push(await one(page, b, check));
  await browser.close();
  writeFileSync(path.join(out, "run.json"), JSON.stringify({
    stamp: new Date().toISOString(), spendUsd: 0, fps: FPS,
    loopSeconds: LOOP_SECONDS, rows: rows.map((r) => ({ brief:
      r.brief.id, ok: r.a.ok, attempts: r.a.attempts.map((t) => ({ n: t.n,
        refusals: t.refusals })), inspect: r.a.inspect, video: r.video })) },
  null, 1) + "\n");
  writeFileSync(path.join(root, "docs/verification/cap-shader-author.txt"),
    proofText(rows));
  console.log(readFileSync(path.join(root,
    "docs/verification/cap-shader-author.txt"), "utf8"));
  if (rows.some((r) => !r.a.ok)) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
