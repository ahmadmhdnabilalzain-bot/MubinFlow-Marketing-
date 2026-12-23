// Delivery with an alpha channel: frames on disk in, a WebM (VP9) or a
// ProRes 4444 file out, and a probe that says whether alpha survived.
import { rgbTo709 } from '../../../tools/lib/rec709.mjs';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { run } from './media';

export type AlphaKind = 'webm-vp9' | 'prores-4444';

export const ALPHA_KINDS: readonly AlphaKind[] = ['webm-vp9', 'prores-4444'];

const EXT: Record<AlphaKind, string> = {
  'webm-vp9': '.webm', 'prores-4444': '.mov',
};

/** The file ending a kind needs; a mismatch is refused in words. */
export function alphaExtension(kind: AlphaKind): string {
  return EXT[kind];
}

export function checkAlphaOut(kind: AlphaKind, out: string): void {
  if (!ALPHA_KINDS.includes(kind)) {
    throw new Error(`unknown alpha kind "${kind}"; use `
      + ALPHA_KINDS.join(' or '));
  }
  if (!out.toLowerCase().endsWith(EXT[kind])) {
    throw new Error(`alpha kind ${kind} writes ${EXT[kind]} files; `
      + `"${out}" has another ending`);
  }
}

/** Encoder arguments for one kind. The settings are fixed so the same
 * frames make the same file. */
export function alphaCodecArgs(kind: AlphaKind): string[] {
  if (kind === 'webm-vp9') {
    return ['-vf', rgbTo709('yuva420p'), '-c:v', 'libvpx-vp9',
      '-pix_fmt', 'yuva420p',
      '-auto-alt-ref', '0', '-b:v', '0', '-crf', '24', '-threads', '4',
      '-row-mt', '0'];
  }
  return ['-vf', rgbTo709('yuva444p10le'), '-c:v', 'prores_ks',
    '-profile:v', '4444',
    '-pix_fmt', 'yuva444p10le', '-vendor', 'apl0', '-threads', '4'];
}

/** The whole encoder command line, for a folder of numbered PNGs. */
export function alphaArgs(
  kind: AlphaKind, fps: number, pattern: string, out: string,
): string[] {
  return ['-v', 'error', '-y', '-f', 'image2', '-framerate', String(fps),
    '-i', pattern, ...alphaCodecArgs(kind), out];
}

/** Encodes numbered PNG frames (with alpha) into an alpha file. */
export function encodeAlpha(
  kind: AlphaKind, fps: number, pattern: string, out: string,
): Promise<void> {
  checkAlphaOut(kind, out);
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', alphaArgs(kind, fps, pattern, out),
      { stdio: ['ignore', 'inherit', 'inherit'] });
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve()
      : reject(new Error('ffmpeg alpha encode failed'))));
  });
}

/** Adds sound to an alpha file without touching its picture. */
export async function muxAlphaSound(
  kind: AlphaKind, video: string, wav: string, out: string, seconds: number,
): Promise<void> {
  const audio = kind === 'webm-vp9'
    ? ['-c:a', 'libopus', '-b:a', '160k'] : ['-c:a', 'pcm_s16le'];
  await run('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', wav,
    '-c:v', 'copy', '-af', 'apad', ...audio, '-t', String(seconds), out]);
}

export interface AlphaProbe {
  codec: string;
  pixFmt: string;
  hasAlpha: boolean;
}

/** Whether a file carries alpha. WebM stores the alpha plane as a side
 * channel that ffprobe reports as a tag, so the tag counts as well as
 * a pixel format with an alpha plane. */
export async function probeAlpha(file: string): Promise<AlphaProbe> {
  const out = await run('ffprobe', ['-v', 'error', '-select_streams',
    'v:0', '-show_entries', 'stream=codec_name,pix_fmt:stream_tags',
    '-of', 'json', resolve(file)]);
  const s = JSON.parse(out).streams?.[0];
  if (!s) throw new Error(`no video stream in ${file}`);
  const tags = s.tags ?? {};
  const tagged = Object.entries(tags).some(([k, v]) =>
    k.toLowerCase() === 'alpha_mode' && String(v) === '1');
  const pixFmt = String(s.pix_fmt ?? '');
  return { codec: String(s.codec_name), pixFmt,
    hasAlpha: tagged || /^(yuva|rgba|bgra|argb|abgr|gbrap)/.test(pixFmt) };
}
