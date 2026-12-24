// One headless Chromium with the guarded context and a pool of pages
// on the scene. Every move of a page goes through seek(), which
// carries the contract: fonts ready, Web Animations paused, two
// animation frames, a time limit, and the moment kept for errors.
import fs from 'node:fs';
import { chromium, type Browser, type Page }
  from 'playwright-core';
import { findChromium } from '../browser';
import { fault, sec, SceneFault } from './fault';
import { Guard, ORIGIN } from './guard';
import { checkSpec } from './limits';
import type { SceneLimits, VideoSpec } from './types';

const ARGS = ['--no-sandbox', '--font-render-hinting=none',
  '--disable-lcd-text', '--force-color-profile=srgb',
  '--disable-gpu-vsync', '--hide-scrollbars', '--use-gl=angle',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--force-webrtc-ip-handling-policy=disable_non_proxied_udp',
  '--host-resolver-rules=MAP * ~NOTFOUND'];

/** Runs inside the page: the seek of the contract. */
const SEEK = async ([t, meta]: readonly [number, FrameMeta | null])
  : Promise<number> => {
  const w = window as unknown as {
    seek: (t: number, m?: FrameMeta) => unknown };
  await w.seek(t, meta ?? undefined);
  void document.body.offsetHeight;
  await document.fonts.ready;
  let paused = 0;
  for (const a of document.getAnimations()) {
    if (a.playState === 'running') { a.pause(); paused += 1; }
  }
  await new Promise<void>((r) => requestAnimationFrame(
    () => requestAnimationFrame(() => r())));
  return paused;
};

/** Second argument of seek, for scenes that hold things per frame:
 * a counter can read its number at `frameTime`, whatever sub-frame
 * `t` is. A scene that ignores it still follows the contract. */
export interface FrameMeta {
  frame: number;
  frameTime: number;
  sub: number;
  subs: number;
  fps: number;
}

export interface PageState {
  page: Page;
  /** The moment last asked of this page, for error reports. */
  at: number;
}

export interface Session {
  guard: Guard;
  pages: PageState[];
  video: VideoSpec;
  errors: { message: string; at: number }[];
  /** Web Animations found running and paused, over the session. */
  paused: number;
  seek(p: PageState, t: number, m?: FrameMeta): Promise<void>;
  shot(p: PageState, t: number, m?: FrameMeta): Promise<Buffer>;
  close(): Promise<void>;
}

const first = (m: string): string => m.split('\n')[0] ?? m;

async function readVideo(page: Page): Promise<VideoSpec> {
  const v = await page.evaluate(() => {
    const w = window as unknown as { VIDEO?: VideoSpec; seek?: unknown };
    return { video: w.VIDEO ?? null, seek: typeof w.seek };
  });
  if (!v.video) {
    throw fault({ code: 'no-video', message: 'the page sets no '
      + 'window.VIDEO = { w, h, duration }' });
  }
  if (v.seek !== 'function') {
    throw fault({ code: 'no-seek', message: 'the page defines no '
      + 'window.seek(t) function' });
  }
  const { w, h, duration } = v.video;
  const good = [w, h, duration].every((n) => Number.isFinite(n) && n > 0);
  if (!good) {
    throw fault({ code: 'bad-video', message: 'window.VIDEO needs w, h '
      + `and duration above 0; found ${JSON.stringify(v.video)}` });
  }
  return v.video;
}

class Live implements Session {
  paused = 0;
  errors: { message: string; at: number }[] = [];
  constructor(
    readonly guard: Guard, readonly pages: PageState[],
    readonly video: VideoSpec, private browser: Browser,
    private limits: SceneLimits, private transparent = false,
  ) {}

  async seek(p: PageState, t: number, m?: FrameMeta): Promise<void> {
    p.at = t;
    let timer: NodeJS.Timeout | undefined;
    const slow = new Promise<never>((_, rej) => {
      timer = setTimeout(() => rej(fault({ code: 'limit-seek',
        message: `seek(${t}) took longer than ${this.limits.seekMs} ms`,
        at: t })), this.limits.seekMs);
    });
    try {
      const run = p.page.evaluate(SEEK, [t, m ?? null] as const);
      this.paused += await Promise.race([run, slow]);
    } catch (e) {
      if (e instanceof SceneFault) throw e;
      const m = first(e instanceof Error ? e.message : String(e));
      throw fault({ code: 'page-error', at: t,
        message: `the page failed at ${sec(t)}: ${m}` });
    } finally { clearTimeout(timer); }
    const err = this.errors.find((x) => x.at === t);
    if (err) {
      throw fault({ code: 'page-error', at: t,
        message: `the page raised an error at ${sec(t)}: ${err.message}` });
    }
  }

  async shot(p: PageState, t: number, m?: FrameMeta): Promise<Buffer> {
    await this.seek(p, t, m);
    return p.page.screenshot({ type: 'png',
      omitBackground: this.transparent });
  }

  async close(): Promise<void> {
    await Promise.race([this.browser.close(),
      new Promise((r) => setTimeout(r, 5000))]);
  }
}

/** One context per page: pages of one context share a window, and
 * all but the front one are throttled. */
async function openPage(
  browser: Browser, scale: number, guard: Guard,
  live: { errors: { message: string; at: number }[] },
  size: { width: number; height: number },
): Promise<{ state: PageState; video: VideoSpec }> {
  const ctx = await browser.newContext({ deviceScaleFactor: scale,
    acceptDownloads: false, serviceWorkers: 'block',
    viewport: { width: 1920, height: 1080 } });
  await guard.install(ctx);
  const page = await ctx.newPage();
  const state: PageState = { page, at: 0 };
  await guard.lock(page);
  page.on('pageerror', (e) => live.errors.push({ message: first(e.message),
    at: state.at }));
  await page.setViewportSize(size);
  await page.goto(`${ORIGIN}/index.html?render`, { waitUntil: 'load' });
  try {
    return { state, video: await readVideo(page) };
  } catch (e) {
    const raised = live.errors[0];
    if (e instanceof SceneFault && raised) {
      throw fault({ ...e.refusal, message: `${e.message} (the page raised: `
        + `${raised.message})` });
    }
    throw e;
  }
}

export interface OpenOptions {
  folder: string;
  scale: number;
  workers: number;
  limits: SceneLimits;
  /** Screenshots keep what the page leaves empty as transparent. */
  transparent?: boolean;
}

/** Opens the pool. The first page reads window.VIDEO, and the others
 * are sized from it; refusals of the contract are thrown. */
export async function openSession(o: OpenOptions): Promise<Session> {
  const exe = findChromium();
  if (!exe) throw new Error('no Chromium; set MARKETING_STUDIO_CHROMIUM');
  if (!fs.existsSync(`${o.folder}/index.html`)) {
    throw fault({ code: 'no-index', message: 'the folder has no index.html' });
  }
  const browser = await chromium.launch({ executablePath: exe, args: ARGS });
  const guard = new Guard(o.folder);
  const errors: Live['errors'] = [];
  try {
    const probe = await openPage(browser, o.scale, guard, { errors },
      { width: 1920, height: 1080 });
    const v = probe.video;
    await probe.state.page.context().close();
    // Before the pool: no page is opened at a size over the limit.
    const over = checkSpec(v, v.fps ?? 30, o.limits)
      .find((r) => r.code === 'limit-side');
    if (over) throw new SceneFault(over);
    const size = { width: Math.round(v.w), height: Math.round(v.h) };
    const pages: PageState[] = [];
    for (let i = 0; i < o.workers; i++) {
      const one = await openPage(browser, o.scale, guard, { errors }, size);
      pages.push(one.state);
    }
    const live = new Live(guard, pages, v, browser, o.limits,
      o.transparent);
    live.errors = errors;
    return live;
  } catch (e) {
    await browser.close();
    throw e;
  }
}
