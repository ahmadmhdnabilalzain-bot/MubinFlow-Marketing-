// A shader written from a brief and baked into a loop clip for a page
// (R2B bake block shader-author-loop): the model port writes, our own
// author path checks it (parse, static check, compile, render, judge)
// in headless Chromium with software WebGL2, then the accepted passes
// are drawn as a 12 s loop and encoded to H.264. No picture is called
// good here: it compiled, moved and looped, or it is refused.
import type { Page } from "playwright-core";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { bundle, openPage } from "./bundle";
import { authorShader, LOOP_SECONDS, type Authored, type Checker,
  type ShaderBrief, type ShaderModel } from "../src";

const FPS = 12;
const SIZE = { w: 480, h: 270 };

const call = <T,>(page: Page, fn: string, args: unknown[]) =>
  page.evaluate(([f, a]) => (globalThis as unknown as { LIVE: Record<
    string, (...x: unknown[]) => unknown> }).LIVE[f as string]!(
    ...(a as unknown[])), [fn, args] as const) as Promise<T>;

const save = (file: string, url: string) => writeFileSync(file,
  Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));

/** The default controls a brief from a page gets: one slider the
 * shader must keep and read. */
export const PAGE_CONTROLS = [{ key: "drift", label: "Drift", min: 0,
  max: 1.5, step: 0.05, default: 0.6 }];

export type Baked = { ok: true; authored: Authored; width: number;
  height: number; frames: number } | { ok: false; authored: Authored };

/** Authors the brief and, when accepted, writes `mp4` and one `.frag`
 * per pass beside it. */
export async function bakeShader(brief: ShaderBrief, model: ShaderModel,
  mp4: string): Promise<Baked> {
  const { browser, page } = await openPage(await bundle());
  const tmp = `${mp4}.frames`;
  try {
    const check: Checker = (passes, b) => call(page, "inspect",
      [{ passes, controls: b.controls, w: 320, h: 180,
        colours: b.colours }]);
    const authored = await authorShader(brief, model, { checker: check });
    if (!authored.ok) return { ok: false, authored };
    mkdirSync(tmp, { recursive: true });
    const n = FPS * LOOP_SECONDS;
    const spec = { passes: authored.passes, controls: brief.controls,
      ...SIZE, colours: brief.colours };
    for (let i = 0; i < n; i += 36) {
      const fr = Array.from({ length: Math.min(36, n - i) },
        (_, k) => (i + k) / n);
      const urls = await call<string[]>(page, "strip", [spec, fr,
        "image/jpeg"]);
      urls.forEach((u, k) => save(path.join(tmp,
        `${String(i + k).padStart(4, "0")}.jpg`), u));
    }
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate",
      String(FPS), "-i", path.join(tmp, "%04d.jpg"), "-c:v", "libx264",
      "-pix_fmt", "yuv420p", "-crf", "24", "-movflags", "+faststart",
      mp4]);
    authored.passes.forEach((p, i) => writeFileSync(
      mp4.replace(/\.mp4$/, `-pass${i + 1}.frag`), p.source));
    return { ok: true, authored, width: SIZE.w, height: SIZE.h,
      frames: n };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
    await browser.close();
  }
}
