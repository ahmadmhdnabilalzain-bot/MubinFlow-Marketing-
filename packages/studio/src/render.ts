// composition file in, MP4 out: validate, prepare, capture, encode,
// mux the sound, measure the sound.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { mixAudio } from './audio';
import { type Loudness, measureLoudness, run } from './media';
import { prepare } from './prepare';
import { expandSoundEvents } from './sound/compose';
import { openRenderer } from './renderer';
import { format, validateComposition } from './validate';
import type { Composition } from './schema';

export interface RenderReport {
  out: string;
  frames: number;
  seconds: number;
  bytes: number;
  loudness: Loudness | null;
}

export function readComposition(file: string): Composition {
  const raw = expandSoundEvents(JSON.parse(fs.readFileSync(file, 'utf8')));
  const v = validateComposition(raw);
  if (!v.ok) {
    throw new Error(`composition refused:\n${v.refusals.map(format)
      .map((l) => `  ${l}`).join('\n')}`);
  }
  return v.composition;
}

function encoder(fps: number, out: string) {
  return spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe',
    '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset',
    'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags',
    '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
}

async function encodeVideo(
  c: Composition, stage: string, pre: Parameters<typeof openRenderer>[0],
  out: string, workers: number,
): Promise<void> {
  const r = await openRenderer(pre, stage, workers);
  const enc = encoder(c.canvas.fps, out);
  const done = new Promise<void>((res, rej) => enc.on('close', (code) => (
    code === 0 ? res() : rej(new Error('ffmpeg encode failed')))));
  const step = workers * 2;
  for (let f = 0; f < c.canvas.frames; f += step) {
    const batch = Array.from({ length: Math.min(step, c.canvas.frames - f) },
      (_, i) => f + i);
    for (const png of await r.capture(batch)) {
      if (!enc.stdin.write(png)) {
        await new Promise((res) => enc.stdin.once('drain', res));
      }
    }
  }
  enc.stdin.end();
  await done;
  await r.close();
}

export async function renderFile(
  compositionFile: string, out: string, workers = Math.min(4, os.cpus().length),
): Promise<RenderReport> {
  const t0 = Date.now();
  const c = readComposition(compositionFile);
  const base = path.dirname(path.resolve(compositionFile));
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-'));
  const pre = await prepare(c, base, stage);
  const silent = `${out}.video.mp4`;
  await encodeVideo(c, stage, pre, silent, workers);
  const wav = path.join(stage, 'mix.wav');
  const hasAudio = await mixAudio(pre, wav);
  if (hasAudio) {
    await run('ffmpeg', ['-v', 'error', '-y', '-i', silent, '-i', wav,
      '-c:v', 'copy', '-af', 'apad', '-c:a', 'aac', '-b:a', '192k', '-t',
      String(c.canvas.frames / c.canvas.fps), out]);
    fs.rmSync(silent);
  } else fs.renameSync(silent, out);
  fs.rmSync(stage, { recursive: true, force: true });
  return { out, frames: c.canvas.frames,
    seconds: (Date.now() - t0) / 1000, bytes: fs.statSync(out).size,
    loudness: hasAudio ? await measureLoudness(out) : null };
}
