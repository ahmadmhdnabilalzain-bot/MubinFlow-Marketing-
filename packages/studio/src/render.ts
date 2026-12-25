// composition file in, MP4 out: validate, prepare, capture, encode,
// mux the sound, measure the sound.
import { filmSizeProblem } from '../../../org/film-sizes.mjs';
import { chain, rgbTo709 } from '../../../tools/lib/rec709.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { mixAudio } from './audio';
import {
  alphaExtension, checkAlphaOut, encodeAlpha, muxAlphaSound, type AlphaKind,
} from './alpha-encode';
import { type Loudness, measureLoudness, run } from './media';
import { prepare } from './prepare';
import { captureMissing, framesDir, release } from './resume';
import { COLOUR_TAGS } from './scenes/encode';
import { expandSoundEvents } from './sound/compose';
import { openRenderer, type MarketingStudioRenderer } from './renderer';
import { measureComposition, type MeasureOptions } from './measure';
import { format, validateComposition } from './validate';
import type { Composition } from './schema';

export interface RenderReport {
  out: string;
  frames: number;
  seconds: number;
  bytes: number;
  loudness: Loudness | null;
}

export function readComposition(file: string, finished = false,
  soundDir?: string): Composition {
  const raw = expandSoundEvents(JSON.parse(fs.readFileSync(file, 'utf8')),
    soundDir);
  const v = validateComposition(raw, { finished });
  if (!v.ok) {
    throw new Error(`composition refused:\n${v.refusals.map(format)
      .map((l) => `  ${l}`).join('\n')}`);
  }
  return v.composition;
}

/** The final's arguments are fixed: the file hash must not move. A
 * draft trades quality for speed. */
function encoder(fps: number, out: string, draft: number | null,
  input = '-') {
  const shrink = draft === null ? '' : `scale=trunc(iw*${draft}/2)*2:`
    + `trunc(ih*${draft}/2)*2:flags=area`;
  // threads and look-ahead are fixed: the same frames, the same file,
  // on any machine and under any load
  const fixed = ['-threads', '4', '-x264-params',
    'rc-lookahead=40:sync-lookahead=0'];
  const q = [...fixed, ...(draft !== null ? ['-preset', 'veryfast',
    '-crf', '30'] : ['-preset', 'medium', '-crf', '16'])];
  const vf = chain(shrink, rgbTo709());
  return spawn('ffmpeg', ['-v', 'error', '-y', '-f',
    input === '-' ? 'image2pipe' : 'image2',
    '-framerate', String(fps), '-i', input, '-vf', vf, '-c:v', 'libx264',
    ...q, '-pix_fmt', 'yuv420p', ...COLOUR_TAGS,
    '-movflags', '+faststart', out],
  { stdio: ['pipe', 'inherit', 'inherit'] });
}

/** The film is encoded from frames on disk, not from a live pipe: the
 * encoder then sees every frame at once, whatever the load, so the
 * same frames make the same file. Disk: the PNGs of every frame until
 * the encode ends (a 30 s film at 1080x1920 and 30 fps is about 900
 * frames, a few MB each: several GB at most); they are deleted once the
 * film is made, and kept when the run dies so the next goes on. */
async function encodeFromDisk(
  c: Composition, r: MarketingStudioRenderer, out: string,
  draft: number | null, dir: string, alpha: AlphaKind | null = null,
): Promise<void> {
  await captureMissing(dir, c.canvas.frames,
    (frames, take) => r.stream(frames, take));
  const pattern = path.join(dir, '%06d.png');
  if (alpha) await encodeAlpha(alpha, c.canvas.fps, pattern, out);
  else {
    const enc = encoder(c.canvas.fps, out, draft, pattern);
    await new Promise<void>((res, rej) => enc.on('close', (code) => (
      code === 0 ? res() : rej(new Error('ffmpeg encode failed')))));
  }
  fs.rmSync(dir, { recursive: true, force: true });
}

/** Where this render's frames are kept. */
function framesOf(c: Composition, file: string, out: string,
  o: RenderOptions, stage: string): string {
  const base = path.dirname(path.resolve(file));
  return framesDir([fs.readFileSync(file, 'utf8'), path.resolve(out),
    String(o.draft ?? ''), o.transparent ?? ''],
  [...c.fonts.map((f) => path.resolve(base, f.file)),
    // Made sounds sit in the stage, new each run; the text names them.
    ...c.sources.map((s) => path.resolve(base, (s as { path: string }).path))
      .filter((p) => !p.startsWith(stage))]);
}

export interface RenderOptions {
  /** Pages working at once. */
  workers?: number;
  /** A draft: this share of the size (0.25 to 1), no blur, no finish
   * chain. Never for delivery. */
  draft?: number;
  /** Skip the measuring pass. Only for measuring the render itself. */
  skipMeasure?: boolean;
  /** Refuse a piece with no motion blur or no depth of field (4ae). */
  finished?: boolean;
  measure?: MeasureOptions;
  /** Deliver with an alpha channel: the page is clear, the file is a
   * WebM (VP9) or a ProRes 4444 by kind, and `out` must end to match.
   * One sample a frame, no finish chain, scale 1, no draft. */
  transparent?: AlphaKind;
  /** Writes the time of each step, in ms, when given. */
  timings?: Record<string, number>;
}

/** What transparent delivery cannot do, refused before any work. */
function checkTransparent(
  c: Composition, o: RenderOptions, out: string,
): void {
  if (!o.transparent) return;
  checkAlphaOut(o.transparent, out);
  if (o.draft !== undefined) {
    throw new Error('transparent delivery cannot be a draft');
  }
  if (c.render.scale !== 1) {
    throw new Error('transparent delivery needs render scale 1');
  }
  if (c.finish.length > 0) {
    throw new Error('transparent delivery cannot take a finish chain: '
      + 'the steps flatten alpha');
  }
}

async function checked(
  r: MarketingStudioRenderer, c: Composition, o: RenderOptions,
): Promise<void> {
  if (o.skipMeasure) return;
  const found = await measureComposition(r, c, o.measure);
  if (found.length) {
    throw new Error(`text refused before render:\n${found.map(format)
      .map((l) => `  ${l}`).join('\n')}`);
  }
}

export async function renderFile(
  compositionFile: string, out: string,
  opts: RenderOptions | number = {},
): Promise<RenderReport> {
  const o: RenderOptions = typeof opts === 'number'
    ? { workers: opts } : opts;
  const workers = o.workers ?? Math.min(4, os.cpus().length);
  const t0 = Date.now();
  const lap = (name: string, from: number) => {
    if (o.timings) o.timings[name] = Date.now() - from;
  };
  const base = path.dirname(path.resolve(compositionFile));
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-'));
  let c: Composition;
  try {
    c = readComposition(compositionFile, o.finished === true,
      path.join(stage, 'sounds'));
    checkTransparent(c, o, out);
    // the file made here is a film (5ay); stills are captured elsewhere
    const big = filmSizeProblem(c.canvas.width, c.canvas.height);
    if (big) throw new Error(big);
  } catch (e) {
    fs.rmSync(stage, { recursive: true, force: true });
    throw e;
  }
  const silent = `${out}.video${o.transparent
    ? alphaExtension(o.transparent) : '.mp4'}`;
  // a failed render leaves neither the stage folder nor a half-made
  // file beside the output
  try {
    let t = Date.now();
    const pre = await prepare(c, base, stage);
    lap('prepare', t);
    t = Date.now();
    const r = await openRenderer(pre, stage, workers,
      { ...(o.draft === undefined ? {} : { draft: o.draft }),
        ...(o.transparent ? { transparent: true } : {}) });
    lap('pageStart', t);
    const draft = o.draft ?? null;
    try {
      t = Date.now();
      await checked(r, c, o);
      lap('measure', t);
      t = Date.now();
      const frames = framesOf(c, compositionFile, out, o, stage);
      try {
        await encodeFromDisk(c, r, silent, draft, frames,
          o.transparent ?? null);
      } finally { release(frames); }
      lap('captureAndEncode', t);
    } finally {
      await r.close();
    }
    t = Date.now();
    const wav = path.join(stage, 'mix.wav');
    const hasAudio = await mixAudio(pre, wav);
    if (hasAudio && o.transparent) {
      await muxAlphaSound(o.transparent, silent, wav, out,
        c.canvas.frames / c.canvas.fps);
      fs.rmSync(silent);
    } else if (hasAudio) {
      await run('ffmpeg', ['-v', 'error', '-y', '-i', silent, '-i', wav,
        '-c:v', 'copy', '-af', 'apad', '-c:a', 'aac', '-b:a', '192k', '-t',
        String(c.canvas.frames / c.canvas.fps), out]);
      fs.rmSync(silent);
    } else fs.renameSync(silent, out);
    lap('mux', t);
    return { out, frames: c.canvas.frames,
      seconds: (Date.now() - t0) / 1000, bytes: fs.statSync(out).size,
      loudness: hasAudio ? await measureLoudness(out) : null };
  } finally {
    fs.rmSync(silent, { force: true });
    fs.rmSync(stage, { recursive: true, force: true });
  }
}
