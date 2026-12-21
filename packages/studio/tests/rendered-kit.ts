// Helpers for tests that need the browser: setup, similarity, contrast.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findChromium } from '../src/browser';
import { rgbBytes } from '../src/media';
import { prepare } from '../src/prepare';
import { openRenderer, type MarketingStudioRenderer } from '../src/renderer';
import { srgbToLinear, contrastRatio } from '../src/picturekit';
import { validateComposition, format } from '../src/validate';
import type { InkBox } from '../src/runtime';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const ASSETS = path.join(ROOT, 'assets');

/** Why rendered tests cannot run here, or null when they can. */
/** Under CI a missing browser or medium is a failure, never a skip. */
function loud(why: string | null): string | null {
  if (why && process.env.CI) throw new Error(`CI cannot skip: ${why}`);
  return why;
}

export function skipReason(): string | null {
  return loud(skipWhy());
}

function skipWhy(): string | null {
  if (!findChromium()) return 'no Chromium found (MARKETING_STUDIO_CHROMIUM)';
  for (const f of ['fonts/IBMPlexSans-Bold.woff2', 'standin/scene.webm']) {
    if (!fs.existsSync(path.join(ASSETS, f))) {
      return `missing assets/${f}: run pnpm --filter `
        + '@payroll/marketing-studio assets';
    }
  }
  return null;
}

export const SIG_W = 54;
export const SIG_H = 96;

export async function open(raw: unknown): Promise<MarketingStudioRenderer> {
  const v = validateComposition(raw);
  if (!v.ok) throw new Error(v.refusals.map(format).join('; '));
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-test-'));
  const pre = await prepare(v.composition, ROOT, stage);
  return openRenderer(pre, stage, 1);
}

/** Small gray signature of a frame, for similarity against references. */
export async function signature(png: Buffer): Promise<number[]> {
  const rgb = await rgbBytes(png, null);
  const w = 1080;
  const h = 1920;
  const out: number[] = [];
  const bx = w / SIG_W;
  const by = h / SIG_H;
  for (let j = 0; j < SIG_H; j++) {
    for (let i = 0; i < SIG_W; i++) {
      let sum = 0;
      for (let y = 0; y < by; y += 4) {
        for (let x = 0; x < bx; x += 4) {
          const o = (Math.floor(j * by + y) * w + Math.floor(i * bx + x)) * 3;
          sum += 0.2126 * (rgb[o] ?? 0) + 0.7152 * (rgb[o + 1] ?? 0)
            + 0.0722 * (rgb[o + 2] ?? 0);
        }
      }
      out.push(Math.round(sum / ((by / 4) * (bx / 4))));
    }
  }
  return out;
}

/** 1 minus the mean absolute difference over 255: 1 is identical. */
export function similarity(a: readonly number[], b: readonly number[]): number {
  let d = 0;
  for (let i = 0; i < a.length; i++) d += Math.abs((a[i] ?? 0) - (b[i] ?? 0));
  return 1 - d / a.length / 255;
}

const lum = (r: number, g: number, b: number): number =>
  0.2126 * srgbToLinear(r / 255) + 0.7152 * srgbToLinear(g / 255)
  + 0.0722 * srgbToLinear(b / 255);

const cropOf = (box: InkBox): { w: number; h: number; x: number; y: number;
  s: string } => {
  const x = Math.max(0, Math.floor(box.x));
  const y = Math.max(0, Math.floor(box.y));
  const w = Math.max(2, Math.min(1080 - x, Math.ceil(box.w)));
  const h = Math.max(2, Math.min(1920 - y, Math.ceil(box.h)));
  return { x, y, w, h, s: `${w}:${h}:${x}:${y}` };
};

/** Contrast measured on the rendered frame, behind the text's own ink:
 * the pixels the text changed (frame with text against the frame with
 * the text hidden), each judged as the text colour against what is
 * behind it there. Returns the 5th percentile of the ratios (the worst
 * few pixels count) and how many ink pixels there were. */
export async function inkContrast(
  withText: Buffer, background: Buffer, box: InkBox,
): Promise<{ ratio: number; pixels: number }> {
  const c = cropOf(box);
  const a = await rgbBytes(withText, c.s);
  const b = await rgbBytes(background, c.s);
  const [r = 0, g = 0, bl = 0] = (box.color.match(/\d+/g) ?? []).map(Number);
  const text = lum(r, g, bl);
  const ratios: number[] = [];
  for (let i = 0; i + 2 < a.length; i += 3) {
    const d = Math.abs((a[i] ?? 0) - (b[i] ?? 0))
      + Math.abs((a[i + 1] ?? 0) - (b[i + 1] ?? 0))
      + Math.abs((a[i + 2] ?? 0) - (b[i + 2] ?? 0));
    if (d < 90) continue;
    ratios.push(contrastRatio(text, lum(b[i] ?? 0, b[i + 1] ?? 0,
      b[i + 2] ?? 0)));
  }
  ratios.sort((p, q) => p - q);
  return { ratio: ratios[Math.floor(ratios.length * 0.05)] ?? 0,
    pixels: ratios.length };
}

/** Mean horizontal and vertical luminance step behind a box: how busy
 * the picture is where the text sits. */
export async function busyness(bg: Buffer, box: InkBox): Promise<number> {
  const c = cropOf(box);
  const b = await rgbBytes(bg, c.s);
  const L = (i: number) => lum(b[i] ?? 0, b[i + 1] ?? 0, b[i + 2] ?? 0);
  let sum = 0;
  let n = 0;
  for (let y = 0; y < c.h - 1; y++) {
    for (let x = 0; x < c.w - 1; x++) {
      const i = (y * c.w + x) * 3;
      sum += Math.abs(L(i) - L(i + 3)) + Math.abs(L(i) - L(i + c.w * 3));
      n += 2;
    }
  }
  return sum / n;
}

export const insideSafe = (
  b: InkBox, safe: { top: number; bottom: number; left: number; right: number },
  w = 1080, h = 1920,
): boolean => b.x >= safe.left - 1 && b.y >= safe.top - 1
  && b.x + b.w <= w - safe.right + 1 && b.y + b.h <= h - safe.bottom + 1;

export const sameBytes = (a: Buffer, b: Buffer): boolean => a.equals(b);
