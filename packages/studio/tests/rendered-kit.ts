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
export function skipReason(): string | null {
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

/** Contrast of a text colour (css rgb string) over the region behind
 * it: the 5th percentile of the per-pixel ratios, so a small bright
 * patch under the text is not averaged away. */
export async function regionContrast(
  bg: Buffer, box: InkBox,
): Promise<number> {
  const x = Math.max(0, Math.floor(box.x));
  const y = Math.max(0, Math.floor(box.y));
  const w = Math.max(2, Math.min(1080 - x, Math.ceil(box.w)));
  const h = Math.max(2, Math.min(1920 - y, Math.ceil(box.h)));
  const rgb = await rgbBytes(bg, `${w}:${h}:${x}:${y}`);
  const [r = 0, g = 0, b = 0] = (box.color.match(/\d+/g) ?? []).map(Number);
  const text = 0.2126 * srgbToLinear(r / 255) + 0.7152 * srgbToLinear(g / 255)
    + 0.0722 * srgbToLinear(b / 255);
  const ratios: number[] = [];
  for (let i = 0; i + 2 < rgb.length; i += 3) {
    const l = 0.2126 * srgbToLinear((rgb[i] ?? 0) / 255)
      + 0.7152 * srgbToLinear((rgb[i + 1] ?? 0) / 255)
      + 0.0722 * srgbToLinear((rgb[i + 2] ?? 0) / 255);
    ratios.push(contrastRatio(text, l));
  }
  ratios.sort((p, q) => p - q);
  return ratios[Math.floor(ratios.length * 0.05)] ?? 0;
}

export const insideSafe = (
  b: InkBox, safe: { top: number; bottom: number; left: number; right: number },
  w = 1080, h = 1920,
): boolean => b.x >= safe.left - 1 && b.y >= safe.top - 1
  && b.x + b.w <= w - safe.right + 1 && b.y + b.h <= h - safe.bottom + 1;

export const sameBytes = (a: Buffer, b: Buffer): boolean => a.equals(b);
