// WAV as 32-bit float (format 3), and decoding of any file to mono
// float samples by FFmpeg run as a program.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { promisify } from 'node:util';
import { SAMPLE_RATE } from './rng';

const exec = promisify(execFile);

export interface Stereo {
  sampleRate: number;
  left: Float32Array;
  right: Float32Array;
}

export function encodeWav(s: Stereo): Buffer {
  const n = s.left.length;
  const data = n * 8;
  const b = Buffer.alloc(44 + data);
  b.write('RIFF', 0); b.writeUInt32LE(36 + data, 4); b.write('WAVE', 8);
  b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(3, 20);
  b.writeUInt16LE(2, 22); b.writeUInt32LE(s.sampleRate, 24);
  b.writeUInt32LE(s.sampleRate * 8, 28); b.writeUInt16LE(8, 32);
  b.writeUInt16LE(32, 34); b.write('data', 36); b.writeUInt32LE(data, 40);
  for (let i = 0; i < n; i++) {
    b.writeFloatLE(s.left[i] ?? 0, 44 + i * 8);
    b.writeFloatLE(s.right[i] ?? 0, 48 + i * 8);
  }
  return b;
}

export function writeWav(file: string, s: Stereo): void {
  fs.writeFileSync(file, encodeWav(s));
}

/** A mono signal as a stereo pair (the same samples both sides). */
export const dualMono = (m: Float32Array, sampleRate = SAMPLE_RATE)
  : Stereo => ({ sampleRate, left: m, right: m });

/** Decodes a file to mono float samples (the mean of left and right)
 * at `rate` (default 48 kHz). */
export async function decodeMono(file: string, rate = SAMPLE_RATE,
  seek?: { from: number; length: number }): Promise<Float32Array> {
  const cut = seek ? ['-ss', String(seek.from), '-t', String(seek.length)]
    : [];
  const r = await exec('ffmpeg', ['-v', 'error', ...cut, '-i', file,
    '-vn', '-ac', '2', '-ar', String(rate), '-f', 'f32le', '-'],
  { encoding: 'buffer', maxBuffer: 1 << 29 });
  const buf = r.stdout;
  const st = new Float32Array(buf.buffer.slice(buf.byteOffset,
    buf.byteOffset + buf.byteLength - (buf.byteLength % 8)));
  const m = new Float32Array(st.length / 2);
  for (let i = 0; i < m.length; i++) {
    m[i] = ((st[2 * i] ?? 0) + (st[2 * i + 1] ?? 0)) / 2;
  }
  return m;
}
