// The renderer interface, and its one implementation: a page with a
// seek(frame) function captured frame by frame by headless Chromium.
import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Browser, type Page } from 'playwright-core';
import { findChromium } from './browser';
import { bundleRuntime, pageHtml } from './page';
import type { Prepared } from './scene';
import { averagePngs, blurTimes } from './media';
import type { InkBox, Ratio } from './runtime';
import { finishFrame } from './finishrun';

export type { InkBox, Ratio };

/** Composition in, frames out. Anything that can do this can render. */
export interface MarketingStudioRenderer {
  readonly name: string;
  /** PNG bytes of each requested frame, in the order given. */
  capture(frames: readonly number[]): Promise<Buffer[]>;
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

async function openPage(
  browser: Browser, pre: Prepared, url: string,
): Promise<Page> {
  const { width, height } = pre.composition.canvas;
  const page = await browser.newPage({ viewport: { width, height },
    deviceScaleFactor: pre.composition.render.scale });
  page.on('pageerror', (e) => { throw e; });
  await page.goto(url);
  await page.evaluate(() => window.__studio.ready());
  return page;
}

class PageRenderer implements MarketingStudioRenderer {
  readonly name = 'chromium-page';
  constructor(
    private browser: Browser,
    private pages: Page[],
    private pre: Prepared,
  ) {}

  /** One frame; a load that failed under pressure is retried, and a
   * frame that still fails stops the render rather than being wrong. */
  private async shot(page: Page, frame: number): Promise<Buffer> {
    for (let attempt = 1; ; attempt++) {
      try {
        await page.evaluate((f) => window.__studio.seek(f), frame);
        return await page.screenshot({ type: 'png',
          animations: 'disabled' });
      } catch (e) {
        if (attempt >= 3) throw e;
      }
    }
  }

  /** An output frame: the blurred, downscaled picture, then the finish
   * chain (nothing is decoded when no step is active). */
  private async frame(page: Page, f: number): Promise<Buffer> {
    return finishFrame(this.pre.composition, f, await this.blurred(page, f));
  }

  private async blurred(page: Page, f: number): Promise<Buffer> {
    const r = this.pre.composition.render;
    const { width, height } = this.pre.composition.canvas;
    const times = blurTimes(f, r.blurSamples, r.shutter);
    const shots: Buffer[] = [];
    for (const t of times) shots.push(await this.shot(page, t));
    if (times.length === 1 && r.scale === 1) return shots[0] as Buffer;
    return averagePngs(shots, r.scale > 1 ? { w: width, h: height } : null);
  }

  async capture(frames: readonly number[]): Promise<Buffer[]> {
    const out: Buffer[] = new Array(frames.length);
    let next = 0;
    const work = async (page: Page) => {
      while (next < frames.length) {
        const i = next++;
        out[i] = await this.frame(page, frames[i] as number);
      }
    };
    await Promise.all(this.pages.map(work));
    return out;
  }

  async ink(frame: number): Promise<InkBox[]> {
    const page = this.pages[0] as Page;
    await page.evaluate((f) => window.__studio.seek(f), frame);
    return page.evaluate(() => window.__studio.ink());
  }

  async background(frame: number): Promise<Buffer> {
    const page = this.pages[0] as Page;
    await page.evaluate((f) => window.__studio.seek(f), frame);
    await page.evaluate(() => window.__studio.hideInk(true));
    return page.screenshot({ type: 'png', animations: 'disabled' });
  }

  async census(frame: number): Promise<Record<string, number>> {
    const page = this.pages[0] as Page;
    await page.evaluate((f) => window.__studio.seek(f), frame);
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
  pre: Prepared, stage: string, workers = 2,
): Promise<MarketingStudioRenderer> {
  const exe = findChromium();
  if (!exe) throw new Error('no Chromium found; set MARKETING_STUDIO_CHROMIUM');
  fs.writeFileSync(path.join(stage, 'index.html'),
    pageHtml(pre, await bundleRuntime()));
  const browser = await chromium.launch({ executablePath: exe, args: ARGS });
  const url = `file://${path.resolve(stage, 'index.html')}`;
  const pages: Page[] = [];
  for (let i = 0; i < workers; i++) {
    pages.push(await openPage(browser, pre, url));
  }
  return new PageRenderer(browser, pages, pre);
}
