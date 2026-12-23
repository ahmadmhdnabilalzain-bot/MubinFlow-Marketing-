// Draws a Lottie file frame by frame in the pre-installed Chromium and
// writes an alpha PNG sequence (00001.png onwards) that the studio
// reads as a `sequence` source with `alpha: true` (the overlay clip).
// The player is lottie-web's light build: it runs no expressions, so a
// file cannot run code in the page.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import { findChromium } from '../browser';
import { probeLottie, type LottieProbe } from './probe';

const ARGS = ['--no-sandbox', '--font-render-hinting=none',
  '--force-color-profile=srgb', '--hide-scrollbars'];

export interface LottieRenderOptions {
  /** A Lottie JSON file. */
  file: string;
  /** Folder for the frames; made if missing. */
  outDir: string;
  /** Output width in pixels; the height follows the file's shape. */
  width?: number;
  /** Frames to write from the start; default is every frame. */
  frames?: number;
}

export interface LottieRender {
  dir: string;
  /** The studio's sequence path pattern for these frames. */
  pattern: string;
  count: number;
  fps: number;
  width: number;
  height: number;
  probe: LottieProbe;
  /** What the player could not draw, in words (from the probe). */
  unsupported: string[];
  /** A source entry for a composition, ready to list under `sources`. */
  source: (id: string) => { id: string; kind: 'sequence'; path: string;
    fps: number; alpha: true };
}

function playerText(): string {
  const req = createRequire(import.meta.url);
  const pkg = req.resolve('lottie-web/package.json');
  return fs.readFileSync(path.join(path.dirname(pkg),
    'build/player/lottie_light.min.js'), 'utf8');
}

const PAGE = (w: number, h: number): string => `<!doctype html><html><body
 style="margin:0;background:transparent"><div id="a"
 style="width:${w}px;height:${h}px;overflow:hidden"></div></body></html>`;

/** The longest side a frame may have, and the most frames a file may
 * hold: a file asking for more is refused before a browser starts. */
export const MAX_SIDE = 8192;
export const MAX_FRAMES = 36000;

/** Output size: the file's own, or the asked width at the same shape. */
export function outputSize(p: LottieProbe, width?: number)
  : { width: number; height: number } {
  if (width !== undefined
    && (!Number.isInteger(width) || width < 1 || width > 4096)) {
    throw new Error('width must be a whole number from 1 to 4096, '
      + `got ${width}`);
  }
  const w = width ?? Math.max(1, Math.round(p.width));
  const h = Math.max(1, Math.round(w * p.height / p.width));
  if (w > MAX_SIDE || h > MAX_SIDE) {
    throw new Error(`the frames would be ${w} by ${h} pixels, too large: `
      + `at most ${MAX_SIDE} on a side; pass a smaller width`);
  }
  return { width: w, height: h };
}

export async function renderLottie(o: LottieRenderOptions)
  : Promise<LottieRender> {
  const doc = JSON.parse(fs.readFileSync(o.file, 'utf8')) as object;
  const probe = probeLottie(doc);
  if (probe.frames < 1) {
    throw new Error('the file holds less than one frame: its last frame '
      + 'is under one frame after its first');
  }
  const count = o.frames ?? probe.frames;
  if (!Number.isInteger(count) || count < 1 || count > probe.frames) {
    throw new Error(`asked for ${o.frames} frames; the file holds `
      + `${probe.frames}`);
  }
  if (count > MAX_FRAMES) {
    throw new Error(`the file holds ${probe.frames} frames; at most `
      + `${MAX_FRAMES} frames are drawn: ask for fewer with frames`);
  }
  const { width, height } = outputSize(probe, o.width);
  const exe = findChromium();
  if (!exe) throw new Error('no Chromium found (MARKETING_STUDIO_CHROMIUM)');
  fs.mkdirSync(o.outDir, { recursive: true });
  // frames of an earlier, longer render would be read as part of this
  // sequence (the studio lists every numbered file in the folder)
  for (const f of fs.readdirSync(o.outDir)) {
    if (/^\d{5}\.png$/.test(f)) fs.rmSync(path.join(o.outDir, f));
  }
  const browser = await chromium.launch({ executablePath: exe, args: ARGS });
  try {
    const page = await browser.newPage({ viewport: { width, height } });
    // The file is drawn from its own bytes: nothing is fetched.
    await page.route('**/*', (r) => r.abort());
    await page.setContent(PAGE(width, height));
    await page.addScriptTag({ content: playerText() });
    await page.evaluate((data) => new Promise<void>((done) => {
      const w = window as unknown as { lottie: { loadAnimation: (a: object)
        => { addEventListener: (e: string, f: () => void) => void } };
        anim: unknown };
      const a = w.lottie.loadAnimation({ container:
        document.getElementById('a'), renderer: 'svg', loop: false,
      autoplay: false, animationData: data });
      w.anim = a;
      a.addEventListener('DOMLoaded', () => done());
    }), doc);
    for (let i = 0; i < count; i++) {
      await page.evaluate((f) => (window as unknown as { anim: {
        goToAndStop: (n: number, isFrame: boolean) => void } })
        .anim.goToAndStop(f, true), i);
      const png = await page.screenshot({ omitBackground: true,
        clip: { x: 0, y: 0, width, height } });
      fs.writeFileSync(path.join(o.outDir,
        `${String(i + 1).padStart(5, '0')}.png`), png);
    }
  } finally {
    await browser.close();
  }
  const pattern = path.join(o.outDir, '%05d.png');
  return { dir: o.outDir, pattern, count, fps: probe.fps, width, height,
    probe, unsupported: probe.unsupported,
    source: (id) => ({ id, kind: 'sequence', path: pattern, fps: probe.fps,
      alpha: true }) };
}
