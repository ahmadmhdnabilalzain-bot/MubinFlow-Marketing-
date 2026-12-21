// Sound files made in code, with no sound tool and no spend: a short
// cue (a tone, optionally sliding) or a loopable pad, written as plain
// 16-bit mono WAV. The maths is the page runtime's own synth, so a file
// made here sounds as the in-code sound of the block would.
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..', '..');
export const RATE = 22050;
/** The voices a cue may take: a tone each. */
export const VOICES = {
  tick: { freq: 880, ms: 90, wave: 'sine', gain: 0.5 },
  chime: { freq: 660, ms: 380, wave: 'triangle', gain: 0.45,
    slideTo: 990 },
  low: { freq: 196, ms: 240, wave: 'sine', gain: 0.55 },
  rise: { freq: 330, ms: 320, wave: 'sine', gain: 0.45, slideTo: 660 },
};
/** The ambient bed: three partials that loop without a seam. */
export const PAD = { freqs: [110, 165, 220], seconds: 4, gain: 0.3 };

/** A 16-bit mono WAV from float samples. */
export function wav(samples, rate = RATE) {
  const n = samples.length, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  return buf;
}

const synth = () => import(pathToFileURL(path.join(root,
  'packages/site-runtime/src/web-b/audio/bank.ts')).href);

export async function voiceWav(name) {
  const { renderTone } = await synth();
  return wav(renderTone(VOICES[name], RATE));
}
export async function padWav() {
  const { renderPad } = await synth();
  return wav(renderPad(PAD, RATE));
}
