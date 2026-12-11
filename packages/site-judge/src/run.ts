import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { Browser, Page } from "playwright-core";
import { open } from "./browser";
import { fpsFrom, round } from "./stats";
import type { Locale, Numbers, RunResult, Viewport } from "./types";

interface Judge { lcp: number | null; cls: number; dts: number[];
  on: boolean; glBytes: number; glContexts: number }

export function withLang(url: string, l: Locale, param: string): string {
  const u = new URL(url);
  if (l === "ar") u.searchParams.set(param, "ar");
  return u.toString();
}

async function settle(p: Page): Promise<void> {
  await p.waitForLoadState("load");
  await p.waitForTimeout(800);
}

/** Scroll top to bottom in even steps, shooting key frames. */
export async function scrollThrough(p: Page, dir: string, n: number):
  Promise<string[]> {
  const total = await p.evaluate(() =>
    document.documentElement.scrollHeight - innerHeight);
  const shots: string[] = [];
  const steps = Math.max(n - 1, 1);
  await p.evaluate(() => { (window as never as { __judge: Judge })
    .__judge.on = true; });
  for (let i = 0; i < n; i++) {
    const y = Math.round(total * i / steps);
    await p.mouse.wheel(0, 0);
    await p.evaluate((yy) => scrollTo(0, yy), y);
    await p.waitForTimeout(450);
    const f = join(dir, `frame-${String(i).padStart(2, "0")}.png`);
    await p.screenshot({ path: f });
    shots.push(f);
  }
  await p.evaluate(() => { (window as never as { __judge: Judge })
    .__judge.on = false; });
  return shots;
}

async function smoothPass(p: Page): Promise<void> {
  const total = await p.evaluate(() =>
    document.documentElement.scrollHeight - innerHeight);
  const stepPx = 60;
  for (let y = 0; y < total; y += stepPx) {
    await p.evaluate((yy) => scrollTo(0, yy), y);
    await p.waitForTimeout(16);
  }
}

export async function read(p: Page, bytes: { total: number;
  requests: number }, errors: string[]): Promise<Numbers> {
  const j = await p.evaluate(() =>
    (window as never as { __judge: Judge }).__judge);
  const f = fpsFrom(j.dts);
  return { fpsMean: f.mean, fpsMin: f.min, fpsP5: f.p5,
    frames: j.dts.length, lcpMs: j.lcp === null ? null : round(j.lcp),
    cls: round(j.cls, 4), totalBytes: bytes.total,
    requests: bytes.requests, glBytes: j.glBytes,
    glContexts: j.glContexts, consoleErrors: errors.slice(0, 10) };
}

export async function runOne(b: Browser, base: string, v: Viewport,
  l: Locale, o: { out: string; param: string; frames: number;
  video: boolean }): Promise<RunResult> {
  const id = `${v.name}-${l}`;
  const dir = join(o.out, id);
  await mkdir(dir, { recursive: true });
  const op = await open(b, v, l, o.video ? { video: dir } : {});
  const { page } = op;
  await page.goto(withLang(base, l, o.param));
  await settle(page);
  await page.evaluate(() => scrollTo(0, 0));
  const meta = await page.evaluate(() => ({
    rtl: getComputedStyle(document.documentElement).direction === "rtl",
    over: document.documentElement.scrollWidth > innerWidth + 1 }));
  const frames = await scrollThrough(page, dir, o.frames);
  await page.evaluate(() => scrollTo(0, 0));
  await page.evaluate(() => { (window as never as { __judge: Judge })
    .__judge.on = true; });
  await smoothPass(page);
  const numbers = await read(page, op.bytes(), op.errors);
  const video = o.video ? await page.video()?.path() ?? null : null;
  await op.ctx.close();
  return { id, viewport: v.name, locale: l, frames, video, numbers,
    dirRtl: meta.rtl, overflowX: meta.over };
}
