// FFmpeg and ffprobe helpers. Both are run as programs; nothing here
// is a dependency in the licence sense.
import { execFile, spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

const exec = promisify(execFile);

export interface Probe {
  width: number;
  height: number;
  fps: number;
  frames: number;
}

export async function run(cmd: string, args: string[]): Promise<string> {
  const r = await exec(cmd, args, { maxBuffer: 1 << 28 });
  return r.stdout;
}

export async function probe(file: string): Promise<Probe> {
  const out = await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
    '-count_frames', '-show_entries',
    'stream=width,height,avg_frame_rate,nb_read_frames', '-of', 'json',
    resolve(file)]);
  const s = JSON.parse(out).streams?.[0];
  if (!s) throw new Error(`no video stream in ${file}`);
  const [a, b] = String(s.avg_frame_rate).split('/').map(Number);
  return { width: s.width, height: s.height,
    fps: b ? (a ?? 0) / b : 1, frames: Number(s.nb_read_frames) || 1 };
}

/** Raw gray bytes of an image or movie frame, cropped then scaled. */
export async function grayBytes(
  file: string, crop: string | null, w: number, h: number,
): Promise<Uint8Array> {
  const vf = [crop ? `crop=${crop}` : '', `scale=${w}:${h}:flags=area`,
    'format=gray'].filter(Boolean).join(',');
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-i', file, '-frames:v', '1',
      '-vf', vf, '-f', 'rawvideo', '-']);
    const chunks: Buffer[] = [];
    p.stdout.on('data', (c: Buffer) => chunks.push(c));
    p.on('error', reject);
    // A dead ffmpeg breaks the pipe; its exit code says why.
    p.stdin.on('error', () => undefined);
    p.on('close', (code) => (code === 0
      ? resolve(new Uint8Array(Buffer.concat(chunks)))
      : reject(new Error(`ffmpeg failed on ${file}`))));
  });
}

/** RGB bytes (3 per pixel) of a PNG, optionally cropped. */
export async function rgbBytes(
  png: Buffer, crop: string | null,
): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const vf = crop ? ['-vf', `crop=${crop}`] : [];
    const p = spawn('ffmpeg', ['-v', 'error', '-f', 'image2pipe', '-i', '-',
      ...vf, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
    const chunks: Buffer[] = [];
    p.stdout.on('data', (c: Buffer) => chunks.push(c));
    p.on('error', reject);
    p.on('close', (code) => (code === 0
      ? resolve(new Uint8Array(Buffer.concat(chunks)))
      : reject(new Error('ffmpeg failed reading a frame'))));
    p.stdin.end(png);
  });
}

export interface Loudness {
  integrated: number;
  truePeak: number;
}

/** Integrated loudness (LUFS) and true peak (dBTP) of a file's audio. */
export async function measureLoudness(file: string): Promise<Loudness> {
  const r = await exec('ffmpeg', ['-hide_banner', '-nostats', '-i', file,
    '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
  { maxBuffer: 1 << 28 });
  const text = r.stderr;
  const tail = text.slice(text.lastIndexOf('Summary:'));
  const num = (re: RegExp) => Number(re.exec(tail)?.[1] ?? Number.NaN);
  return { integrated: num(/I:\s+(-?[\d.]+) LUFS/),
    truePeak: num(/Peak:\s+(-?[\d.]+) dBFS/) };
}

/** Mean of equally sized PNG frames, optionally resized: motion blur
 * from sub-frames and the downsample of a supersampled frame. */
export async function averagePngs(
  pngs: Buffer[], size: { w: number; h: number } | null,
  alpha = false,
): Promise<Buffer> {
  const n = pngs.length;
  const mix = n > 1 ? [`tmix=frames=${n}`, `select=eq(n\\,${n - 1})`] : [];
  const fit = size ? [`scale=${size.w}:${size.h}:flags=lanczos`] : [];
  // colour is weighted by alpha while averaged, or edges over nothing
  // darken towards the black of empty pixels
  const vf = alpha
    ? ['format=gbrap', 'premultiply=inplace=1', ...mix, ...fit,
      'unpremultiply=inplace=1', 'format=rgba'].join(',')
    : [...mix, ...fit, 'format=rgb24'].join(',');
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-f', 'image2pipe',
      '-framerate', '30', '-i', '-', '-vf', vf, '-frames:v', '1', '-f',
      'image2pipe', '-c:v', 'png', '-']);
    const chunks: Buffer[] = [];
    p.stdout.on('data', (c: Buffer) => chunks.push(c));
    p.on('error', reject);
    p.on('close', (code) => (code === 0
      ? resolve(Buffer.concat(chunks))
      : reject(new Error('ffmpeg failed averaging frames'))));
    p.stdin.on('error', () => undefined);
    p.stdin.end(Buffer.concat(pngs));
  });
}

/** Times, in frames, at which the shutter samples output frame f. */
export function blurTimes(f: number, samples: number, shutter: number)
  : number[] {
  if (samples <= 1) return [f];
  return Array.from({ length: samples }, (_, i) =>
    Math.max(0, f + shutter * ((i + 0.5) / samples - 0.5)));
}
