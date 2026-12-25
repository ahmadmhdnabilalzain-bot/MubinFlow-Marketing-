// A Rive file to an alpha PNG sequence: open it, pick the state
// machine, set its inputs by name, step the clock by hand and write
// one PNG a frame. The background stays transparent.
import { CLASSES, MAKER_FPS } from '../../../../tools/lib/frame-rate.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import type { Page } from 'playwright-core';
import { findChromium } from '../browser';
import {
  RiveInputError, type InputSetting, type RiveContents,
  type RiveInputValue,
  parseContents, pickPlay, resolveInputs,
} from './inputs';
import {
  BATCH_SCRIPT, FAKE_CLOCK, OPEN_SCRIPT, PAGE_HTML, RIVE_ORIGIN, SETUP_SCRIPT,
} from './page';
import { findRiveRuntime } from './runtime';

export interface RenderRiveOptions {
  file: string;
  outDir: string;
  /** Output size in pixels. */
  width?: number;
  height?: number;
  frames?: number;
  fps?: number;
  artboard?: string;
  /** A state machine to play; not with `animation`. */
  stateMachine?: string;
  /** A timeline animation to play; the first one when the artboard has
   * no state machine and none is named. */
  animation?: string;
  /** Inputs set by name before the first frame. */
  inputs?: Record<string, RiveInputValue>;
  /** Folder holding rive.js and rive.wasm, when not installed. */
  runtimeDir?: string;
  /** File name stem of each frame. */
  prefix?: string;
}

export interface RenderRiveResult {
  frames: string[];
  width: number;
  height: number;
  fps: number;
  artboard: string;
  /** The machine played, or null when an animation played. */
  stateMachine: string | null;
  /** The animation played, or null when a state machine played. */
  animation: string | null;
  inputs: InputSetting[];
  /** Pixels with any opacity, one number a frame. */
  visiblePixels: number[];
}

/** Most pixels one run may draw, all frames together: 1800 frames of
 * 1920x1080 fit, 1800 frames of 4096x4096 do not. */
export const MAX_TOTAL_PIXELS = 4_000_000_000;
/** Pixels read back from the page in one call; frames go to disk in
 * batches of this size, so memory does not grow with the run. */
const BATCH_PIXELS = 64_000_000;

export function batchSize(width: number, height: number): number {
  return Math.max(1, Math.min(60, Math.floor(BATCH_PIXELS / (width * height))));
}

const intIn = (name: string, v: number, lo: number, hi: number): number => {
  if (!Number.isInteger(v) || v < lo || v > hi) {
    throw new Error(`${name} must be a whole number from ${lo} to ${hi}; `
      + `got ${v}.`);
  }
  return v;
};

function mime(u: string): string {
  return u.endsWith('.js') ? 'text/javascript'
    : u.endsWith('.wasm') ? 'application/wasm' : 'text/html';
}

/** A shorter run must not leave the end of a longer one in the folder:
 * only files named like our own frames are removed. */
function dropOldFrames(dir: string, stem: string): void {
  const esc = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const own = new RegExp(`^${esc}-\\d{4}\\.png$`);
  for (const f of fs.readdirSync(dir)) {
    if (own.test(f)) fs.rmSync(path.join(dir, f));
  }
}

async function openPage(
  runtimeDir: string | undefined,
): Promise<{ page: Page; close: () => Promise<void> }> {
  const rt = findRiveRuntime(runtimeDir);
  if (!rt) {
    throw new Error('The Rive runtime is not installed: add the package '
      + '@rive-app/canvas, or set RIVE_RUNTIME_DIR to a folder with '
      + 'rive.js and rive.wasm.');
  }
  const exe = findChromium();
  if (!exe) throw new Error('No Chromium to play the Rive file in.');
  const browser = await chromium.launch(
    { executablePath: exe, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    await page.addInitScript(FAKE_CLOCK);
    // Only the player's own files are served; the later route wins.
    await page.route('**/*', (r) => r.abort());
    await page.route(`${RIVE_ORIGIN}/**`, (r) => {
      const u = new URL(r.request().url()).pathname;
      const body = u === '/rive.js' ? fs.readFileSync(rt.js)
        : u === '/rive.wasm' ? fs.readFileSync(rt.wasm) : PAGE_HTML;
      return r.fulfill({ body, contentType: mime(u) });
    });
    await page.goto(`${RIVE_ORIGIN}/`);
    await page.addScriptTag({ url: `${RIVE_ORIGIN}/rive.js` });
    return { page, close: () => browser.close() };
  } catch (e) {
    await browser.close();
    throw e;
  }
}

async function readContents(
  page: Page, file: string, w: number, h: number,
): Promise<RiveContents> {
  const arg = { b64: fs.readFileSync(file).toString('base64'),
    wasm: `${RIVE_ORIGIN}/rive.wasm`, width: w, height: h };
  const raw = await page.evaluate(`${OPEN_SCRIPT}(${JSON.stringify(arg)})`);
  return parseContents(raw);
}

/** What the file holds: artboards, animations, machines and inputs. */
export async function probeRive(
  file: string, runtimeDir?: string,
): Promise<RiveContents> {
  const { page, close } = await openPage(runtimeDir);
  try {
    return await readContents(page, file, 64, 64);
  } finally {
    await close();
  }
}

/** Plays the file and writes `frames` transparent PNGs. An input the
 * file does not have is refused before anything is written. */
export async function renderRive(
  o: RenderRiveOptions,
): Promise<RenderRiveResult> {
  const width = intIn('width', o.width ?? 512, 16, 4096);
  const height = intIn('height', o.height ?? 512, 16, 4096);
  const frames = intIn('frames', o.frames ?? 60, 1, 1800);
  const fps = intIn('fps', o.fps ?? CLASSES.animation.deliver,
    MAKER_FPS.min, MAKER_FPS.max);
  const total = width * height * frames;
  if (total > MAX_TOTAL_PIXELS) {
    throw new Error(`${frames} frames of ${width}x${height} draw `
      + `${total.toLocaleString('en-GB')} pixels; a run may draw at most `
      + `${MAX_TOTAL_PIXELS.toLocaleString('en-GB')}. Use fewer frames or `
      + 'a smaller size.');
  }
  if (!fs.existsSync(o.file)) throw new Error(`No Rive file at ${o.file}.`);
  const { page, close } = await openPage(o.runtimeDir);
  try {
    const contents = await readContents(page, o.file, width, height);
    const pick = pickPlay(contents, o.artboard, o.stateMachine, o.animation);
    if (!pick.machine && Object.keys(o.inputs ?? {}).length) {
      throw new RiveInputError(`Artboard "${pick.artboard.name}" plays the `
        + `animation "${pick.animation}", which has no inputs to set.`);
    }
    const inputs = pick.machine ? resolveInputs(pick.machine, o.inputs ?? {})
      : [];
    const arg = { artboard: pick.artboard.name,
      machine: pick.machine?.name ?? null, animation: pick.animation,
      inputs, fps };
    await page.evaluate(`${SETUP_SCRIPT}(${JSON.stringify(arg)})`);
    fs.mkdirSync(o.outDir, { recursive: true });
    const stem = o.prefix ?? 'frame';
    dropOldFrames(o.outDir, stem);
    const files: string[] = [];
    const seen: number[] = [];
    try {
      const step = batchSize(width, height);
      while (files.length < frames) {
        const count = Math.min(step, frames - files.length);
        const got = await page.evaluate(
          `${BATCH_SCRIPT}(${JSON.stringify({ count })})`) as
          { png: string; seen: number }[];
        for (const g of got) {
          const n = String(files.length).padStart(4, '0');
          const f = path.join(o.outDir, `${stem}-${n}.png`);
          fs.writeFileSync(f, Buffer.from(g.png, 'base64'));
          files.push(f);
          seen.push(g.seen);
        }
      }
    } catch (e) {
      dropOldFrames(o.outDir, stem);
      throw e;
    }
    return { frames: files, width, height, fps, artboard: pick.artboard.name,
      stateMachine: pick.machine?.name ?? null, animation: pick.animation,
      inputs, visiblePixels: seen };
  } finally {
    await close();
  }
}
