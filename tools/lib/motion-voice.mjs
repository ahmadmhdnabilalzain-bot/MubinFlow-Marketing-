// LEDGER 4ou, 4na: Gemini never writes Arabic. The words of an Arabic
// voice-over come from speech-to-text, run by code on the film's sound
// track and metered under the same job; the note keeps them apart
// (`arabicVoice`) for Claude to read. The speech-to-text is ElevenLabs
// Scribe v2 hosted by fal (tools/lib/fal-scribe.mjs): the direct
// ElevenLabs key may not use speech-to-text (401). A film with no sound
// track is not sent; one whose speech is not Arabic keeps only the
// language Scribe named.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { scribeRun } from './fal-scribe.mjs';
import { withUsage } from './usage.mjs';

export const ARABIC_MIN_PROBABILITY = 0.5;

/** The sound track as small mono mp3 bytes. */
export function audioOf(file) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-voice-'));
  const out = path.join(dir, 'voice.mp3');
  try {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', file, '-vn', '-ac',
      '1', '-ar', '16000', '-b:a', '32k', out]);
    return new Uint8Array(fs.readFileSync(out));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** The answer as the note keeps it: the language, and for Arabic the
 * words with their times. Throws when the answer has no times. */
export function readScribe(j) {
  if (!Array.isArray(j.words)) throw new Error('scribe: no words in answer');
  const language = String(j.language_code ?? 'und');
  const p = typeof j.language_probability === 'number'
    ? j.language_probability : 0;
  const arabic = /^(ar|ara|arb|arz)([-_]|$)/i.test(language)
    && p >= ARABIC_MIN_PROBABILITY;
  const words = j.words.filter((w) => w.type === undefined
    || w.type === 'word').map((w) => {
    if (typeof w.text !== 'string' || !(w.end >= w.start)
      || !(w.start >= 0)) throw new Error('scribe: a word has bad times');
    return { text: w.text, start: w.start, end: w.end };
  });
  return { language, probability: p, arabic, words,
    seconds: j.audio_duration_secs ?? words.at(-1)?.end ?? null };
}

/** Runs speech-to-text on a film's sound; null for a film with none.
 * One paid call, metered by the gateway (role motion-notes). `askFn`
 * is a seam for tests: it takes the sound bytes, returns fal's answer. */
export async function voiceOf(file, hasAudio, usage, askFn) {
  if (!hasAudio) return null;
  const bytes = audioOf(file);
  if (askFn) return readScribe(await askFn(bytes));
  return withUsage(usage, async () => readScribe(await scribeRun(bytes)));
}
