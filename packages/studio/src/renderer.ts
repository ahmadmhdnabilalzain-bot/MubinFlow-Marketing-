// The renderer interface, and its one implementation: a page with a
// seek(frame) function captured frame by frame by headless Chromium.
import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Browser, type Page } from 'playwright-core';
import { findChromium } from './browser';
import { bundleRuntime, pageHtml } from './page';
import type { Prepared } from './scene';
import { blurTimes } from './media';
import { averageFast } from './average';
import {
  cdpShooter, playwrightShooter, stepTimes, type Shooter,
} from './capture';
import { PROBE_JS, type TextBox } from './layout-probe';
import { orderedPool } from './ordered';
import type { InkBox, Ratio } from './runtime';
import { finishFrame } from './finishrun';

export type { InkBox, Ratio };

/** Composition in, frames out. Anything that can do this can render. */
export interface MarketingStudioRenderer {
  readonly name: string;
  /** PNG bytes of each requested frame, in the order given. */
  capture(frames: readonly number[]): Promise<Buffer[]>;
  /** Every frame in order, handed on one by one as it is ready, with
   * several pages working ahead. Memory is bounded by a window. */
  stream(frames: readonly number[],
    sink: (png: Buffer, index: number) => Promise<void>): Promise<void>;
  /** Every piece of read text laid out in the page at a frame. */
  layout(frame: number): Promise<TextBox[]>;
  /** Boxes of the ink (read text) in a frame, in canvas pixels. */
  ink(frame: number): Promise<InkBox[]>;
  /** PNG of a frame with the ink hidden: what the text sits on. */
  background(frame: number): Promise<Buffer>;
  /** Elements drawn for each clip in a frame. */
  census(frame: number): Promise<Record<string, number>>;
  /** Measured Arabic-to-Latin scale of two font ids at a weight. */
  ratio(en: string, ar: string, weight: number): Promise<Ratio>;
  close(): Promise<void>;
}

const ARGS = ['--no-sandbox', '--font-render-hinting=none',
  '--disable-lcd-text', '--force-color-profile=srgb',
  '--disable-gpu-vsync', '--hide-scrollbars',
  '--allow-file-access-from-files'];

export interface OpenOptions {
  /** Draft: no sub-frame blur, no finish chain, captured at the
   * canvas size; `draft` is the share the encoder shrinks it to
   * (0.25 to 1). Not for delivery. */
  draft?: number;
  /** Capture with Playwright's own screenshot (the reference path). */
  reference?: boolean;
  /** Transparent: the page background is clear and frames keep their
   * alpha. One sample per frame (no blur) and no finish chain, since
   * both flatten alpha. */
  transparent?: boolean;
}

const CLEAR = 'html,body,#root{background:transparent !important;}';

const faults = new WeakMap<Page, () => void>();

/** Keeps the first error a page throws; the returned check raises it.
 * Throwing from the event itself would end the whole process. */
export function pageFaults(page: Pick<Page, 'on'>): () => void {
  let first: Error | null = null;
  page.on('pageerror', (e) => { first ??= e; });
  return () => { if (first) throw first; };
}

async function openPage(
  browser: Browser, pre: Prepared, url: string, scale: number,
  transparent = false,
): Promise<Page> {
  const { width, height } = pre.composition.canvas;
  const page = await browser.newPage({ viewport: { width, height },
    deviceScaleFactor: scale });
  const check = pageFaults(page);
  faults.set(page, check);
  await page.goto(url);
  if (transparent) {
    await page.addStyleTag({ content: CLEAR });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setDefaultBackgroundColorOverride',
      { color: { r: 0, g: 0, b: 0, a: 0 } });
  }
  await page.evaluate(() => window.__studio.ready());
  check();
  return page;
}

class PageRenderer implements MarketingStudioRenderer {
  readonly name = 'chromium-page';
  constructor(
    private browser: Browser,
    private pages: Page[],
    private shooters: Shooter[],
    private pre: Prepared,
    private draft: number | null,
    private transparent = false,
  ) {}

  /** An output frame: the blurred, downscaled picture, then the finish
   * chain (nothing is decoded when no step is active). A draft is the
   * plain picture at its own size. */
  private async frame(lane: number, f: number): Promise<Buffer> {
    const shooter = this.shooters[lane] as Shooter;
    const check = faults.get(this.pages[lane] as Page) as () => void;
    if (this.draft !== null || this.transparent) {
      const shot = await shooter.shot(f);
      check();
      return shot;
    }
    const blurred = await this.blurred(shooter, f);
    check();
    const t = Date.now();
    const done = finishFrame(this.pre.composition, f, blurred);
    stepTimes.finish += Date.now() - t;
    return done;
  }

  private async blurred(shooter: Shooter, f: number): Promise<Buffer> {
    const r = this.pre.composition.render;
    const { width, height } = this.pre.composition.canvas;
    const times = blurTimes(f, r.blurSamples, r.shutter);
    const shots: Buffer[] = [];
    for (const t of times) shots.push(await shooter.shot(t));
    if (times.length === 1 && r.scale === 1) return shots[0] as Buffer;
    const t = Date.now();
    const avg = await averageFast(shots,
      r.scale > 1 ? { w: width, h: height } : null);
    stepTimes.average += Date.now() - t;
    return avg;
  }

  async capture(frames: readonly number[]): Promise<Buffer[]> {
    const out: Buffer[] = new Array(frames.length);
    await this.stream(frames, async (png, i) => { out[i] = png; });
    return out;
  }

  async stream(
    frames: readonly number[],
    sink: (png: Buffer, index: number) => Promise<void>,
  ): Promise<void> {
    await orderedPool(frames.length,
      (i, lane) => this.frame(lane, frames[i] as number), sink,
      { workers: this.pages.length });
  }

  /** The first page, moved to a frame; a page error is raised. */
  private async at(frame: number): Promise<Page> {
    const page = this.pages[0] as Page;
    await page.evaluate((f) => window.__studio.seek(f), frame);
    faults.get(page)?.();
    return page;
  }

  async layout(frame: number): Promise<TextBox[]> {
    const page = await this.at(frame);
    return page.evaluate(PROBE_JS) as Promise<TextBox[]>;
  }

  async ink(frame: number): Promise<InkBox[]> {
    const page = await this.at(frame);
    return page.evaluate(() => window.__studio.ink());
  }

  async background(frame: number): Promise<Buffer> {
    const page = await this.at(frame);
    await page.evaluate(() => window.__studio.hideInk(true));
    return page.screenshot({ type: 'png', animations: 'disabled' });
  }

  async census(frame: number): Promise<Record<string, number>> {
    const page = await this.at(frame);
    return page.evaluate(() => window.__studio.census());
  }

  async ratio(en: string, ar: string, weight: number): Promise<Ratio> {
    const page = this.pages[0] as Page;
    return page.evaluate(([a, b, w]) =>
      window.__studio.ratio(a as string, b as string, w as number),
    [en, ar, weight] as const);
  }

  async close(): Promise<void> {
    await this.browser.close();
  }
}

/** Opens the page renderer on a prepared composition (stage folder). */
export async function openRenderer(
  pre: Prepared, stage: string, workers = 2, opts: OpenOptions = {},
): Promise<MarketingStudioRenderer> {
  const exe = findChromium();
  if (!exe) throw new Error('no Chromium found; set MARKETING_STUDIO_CHROMIUM');
  fs.writeFileSync(path.join(stage, 'index.html'),
    pageHtml(pre, await bundleRuntime()));
  const browser = await chromium.launch({ executablePath: exe, args: ARGS });
  const url = `file://${path.resolve(stage, 'index.html')}`;
  // A draft is captured at full size and shrunk by the encoder: a
  // fractional capture scale is not bit-stable under load.
  const scale = opts.draft === undefined ? pre.composition.render.scale : 1;
  try {
    const pages = await Promise.all(Array.from({ length: workers },
      () => openPage(browser, pre, url, scale, opts.transparent)));
    const shooters = await Promise.all(pages.map((p) => (opts.reference
      ? playwrightShooter(p)
      : cdpShooter(p, pre.composition.canvas, scale))));
    return new PageRenderer(browser, pages, shooters, pre,
      opts.draft ?? null, opts.transparent === true);
  } catch (e) {
    // a page that will not open must not leave the browser running
    await browser.close().catch(() => undefined);
    throw e;
  }
}
