// Frames on disk: a scene page captured with its transparency, blank
// frames, the hero's layers laid together, the white ceiling and the
// ProRes 4444 file.
import fs from 'node:fs';
import path from 'node:path';
import { encodeAlpha } from '../alpha-encode';
import { run } from '../media';
import { captureFrames } from '../scenes/capture';
import { limitsOf } from '../scenes/limits';
import { openSession } from '../scenes/session';
import { FONT_DIR } from './letters';
import { SHUTTER, WHITE_MAX, isFast } from './rules';
import type { Page } from './page';

export const frameName = (i: number): string =>
  `f${String(i + 1).padStart(4, '0')}.png`;
export const PATTERN = 'f%04d.png';
const SUBFRAMES = 12;
/** Frames held in memory at once. */
const BATCH = 24;

/** Captures every frame of the page into `dir`; fast ones with the
 * blur of a 180-degree shutter. */
export async function capturePage(
  page: Page, dir: string, workers = 3,
): Promise<void> {
  const scene = path.join(dir, 'scene');
  fs.mkdirSync(path.join(scene, 'fonts'), { recursive: true });
  fs.writeFileSync(path.join(scene, 'index.html'), page.html);
  for (const f of page.fonts) {
    fs.copyFileSync(path.join(FONT_DIR, f), path.join(scene, 'fonts', f));
  }
  const d = page.data;
  const s = await openSession({ folder: scene, scale: 1, workers,
    limits: limitsOf(), transparent: true });
  try {
    const all = Array.from({ length: d.frames }, (_, i) => i);
    const fast = (f: number) => d.layer !== 'back' && isFast(f, d.hits);
    for (const [frames, samples] of [[all.filter((f) => !fast(f)), 1],
      [all.filter(fast), SUBFRAMES]] as const) {
      for (let i = 0; i < frames.length; i += BATCH) {
        const some = frames.slice(i, i + BATCH);
        const pngs = await captureFrames(s, some, { fps: d.fps, samples,
          maxSamples: SUBFRAMES, shutter: SHUTTER, seconds: d.seconds,
          alpha: true, deadline: Date.now() + 600_000 });
        some.forEach((f, k) => fs.writeFileSync(
          path.join(dir, frameName(f)), pngs[k]!));
      }
    }
    if (s.errors[0]) throw new Error(`title page: ${s.errors[0].message}`);
  } finally { await s.close(); }
}

/** Fills the frames the renderer skipped with empty ones. */
export async function fillBlank(
  dir: string, frames: number, w: number, h: number,
): Promise<void> {
  const blank = path.join(dir, 'blank.png');
  await run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    `color=c=black@0.0:s=${w}x${h},format=rgba`, '-frames:v', '1', blank]);
  for (let i = 0; i < frames; i++) {
    const f = path.join(dir, frameName(i));
    if (!fs.existsSync(f)) fs.copyFileSync(blank, f);
  }
  fs.rmSync(blank);
}

/** No channel of any pixel brighter than the white ceiling. */
export const ceilingFilter = `format=rgba,lutrgb=`
  + ['r', 'g', 'b'].map((c) => `${c}='min(val,${WHITE_MAX})'`).join(':');

/** Lays the folders over one another, first at the back, holds the
 * white ceiling and writes the numbered frames into `out`. */
export async function layTogether(
  dirs: string[], out: string, fps: number, [w, h]: [number, number],
): Promise<void> {
  fs.mkdirSync(out, { recursive: true });
  const inputs = dirs.flatMap((d) => ['-framerate', String(fps), '-i',
    path.join(d, PATTERN)]);
  let graph = '[0]format=rgba[a0]';
  for (let i = 1; i < dirs.length; i++) {
    graph += `;[a${i - 1}][${i}]overlay=format=rgb:alpha=straight[a${i}]`;
  }
  graph += `;[a${dirs.length - 1}]scale=${w}:${h}:flags=lanczos,`
    + `${ceilingFilter}[v]`;
  await run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex',
    graph, '-map', '[v]', path.join(out, PATTERN)]);
}

export function toProres(
  frames: string, out: string, fps: number,
): Promise<void> {
  return encodeAlpha('prores-4444', fps, path.join(frames, PATTERN), out);
}
