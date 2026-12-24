import { mkdir } from "node:fs/promises";
import { sideways } from "../../contract/src/site-overflow.mjs";
import { join } from "node:path";
import type { Browser, Page } from "playwright-core";
import { open } from "./browser";
import { drive, readInp } from "./inp";
import { fpsFrom, round } from "./stats";
import { PHONE_PROFILE, type Locale, type Numbers, type RunResult,
  type Viewport } from "./types";

interface Judge { lcp: number | null; cls: number; dts: number[];
  on: boolean; glBytes: number; glContexts: number;
  gpuBytes: number; gpuBuffers: number; gpuTextures: number }

export function withLang(url: string, l: Locale, param: string): string {
  const u = new URL(url);
  if (l === "ar") u.searchParams.set(param, "ar");
  return u.toString();
}

/** The address of one page in one language. With `arPath`, Arabic
 *  lives under its own folder; otherwise it is the query switch. */
export function pageUrl(base: string, path: string, l: Locale,
  o: { param: string; arPath?: string }): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  if (l === "ar" && o.arPath) {
    const root = "/" + o.arPath.replace(/^\/+|\/+$/g, "");
    return new URL(root + (p === "/" ? "/" : p), base).toString();
  }
  return withLang(new URL(p, base).toString(), l, o.param);
}

/** A short, file-safe name for a path; "" for the root. */
export function slug(path: string): string {
  return path.replace(/^\/+|\/+$/g, "").replace(/[^\w-]+/g, "_");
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
  requests: number }, errors: string[], driven = 0): Promise<Numbers> {
  const inp = await readInp(p, driven);
  const j = await p.evaluate(() =>
    (window as never as { __judge: Judge }).__judge);
  const f = fpsFrom(j.dts);
  return { fpsMean: f.mean, fpsMin: f.min, fpsP5: f.p5,
    frames: j.dts.length, lcpMs: j.lcp === null ? null : round(j.lcp),
    cls: round(j.cls, 4), totalBytes: bytes.total,
    requests: bytes.requests, glBytes: j.glBytes,
    glContexts: j.glContexts, gpuBytes: j.gpuBytes,
    gpuBuffers: j.gpuBuffers, gpuTextures: j.gpuTextures,
    consoleErrors: errors.slice(0, 10),
    inpWorstMs: inp.worst, inpP75Ms: inp.p75, interactions: inp.count };
}

interface RunOpts { out: string; param: string; frames: number;
  video: boolean; page: string; arPath?: string }

export async function runOne(b: Browser, base: string, v: Viewport,
  l: Locale, o: RunOpts): Promise<RunResult> {
  const s = slug(o.page);
  const id = `${v.name}-${l}${s ? `-${s}` : ""}`;
  const dir = join(o.out, id);
  await mkdir(dir, { recursive: true });
  const op = await open(b, v, l, o.video ? { video: dir } : {});
  const { page } = op;
  await page.goto(pageUrl(base, o.page, l, o));
  await settle(page);
  await page.evaluate(() => scrollTo(0, 0));
  const rtl = await page.evaluate(() =>
    getComputedStyle(document.documentElement).direction === "rtl");
  const { over } = await page.evaluate(sideways, v.width);
  const frames = await scrollThrough(page, dir, o.frames);
  await page.evaluate(() => scrollTo(0, 0));
  await page.evaluate(() => { (window as never as { __judge: Judge })
    .__judge.on = true; });
  await smoothPass(page);
  await page.evaluate(() => { (window as never as { __judge: Judge })
    .__judge.on = false; });
  const driven = await drive(page, v.mobile);
  const numbers = await read(page, op.bytes(), op.errors, driven);
  const video = o.video ? await page.video()?.path() ?? null : null;
  await op.ctx.close();
  return { id, viewport: v.name, locale: l, frames, video, numbers,
    dirRtl: rtl, overflowX: over, page: o.page };
}

/** The phone profile: load, then drive input; LCP, CLS and INP. */
export async function runThrottled(b: Browser, base: string, l: Locale,
  o: RunOpts): Promise<RunResult> {
  const v: Viewport = { name: "phone", mobile: true,
    width: PHONE_PROFILE.width, height: PHONE_PROFILE.height };
  const s = slug(o.page);
  const id = `phone-${l}${s ? `-${s}` : ""}-throttled`;
  const op = await open(b, v, l, { throttle: true });
  await op.page.goto(pageUrl(base, o.page, l, o), { timeout: 60000 });
  await op.page.waitForLoadState("load");
  await op.page.waitForTimeout(2500);
  const driven = await drive(op.page, true);
  const numbers = await read(op.page, op.bytes(), op.errors, driven);
  const rtl = await op.page.evaluate(() =>
    getComputedStyle(document.documentElement).direction === "rtl");
  const { over } = await op.page.evaluate(sideways, v.width);
  await op.ctx.close();
  return { id, viewport: "phone", locale: l, frames: [], video: null,
    numbers, dirRtl: rtl, overflowX: over, page: o.page };
}
