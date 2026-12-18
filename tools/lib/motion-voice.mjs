// LEDGER 4ou, 4na: Gemini never writes Arabic. The words of an Arabic
// voice-over come from speech-to-text (ElevenLabs Scribe), run by code
// on the film's sound track and metered under the same job; the note
// keeps them apart (`arabicVoice`) for Claude to read. A film with no
// sound track is not sent; one whose speech is not Arabic keeps only
// the language Scribe named.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gatedFetch, withUsage } from './usage.mjs';

const URL_ = 'https://api.elevenlabs.io/v1/speech-to-text';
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
  const arabic = /^(ar|ara)/.test(language) && p >= ARABIC_MIN_PROBABILITY;
  const words = j.words.filter((w) => w.type === undefined
    || w.type === 'word').map((w) => {
    if (typeof w.text !== 'string' || !(w.end >= w.start)
      || !(w.start >= 0)) throw new Error('scribe: a word has bad times');
    return { text: w.text, start: w.start, end: w.end };
  });
  return { language, probability: p, arabic, words,
    seconds: j.audio_duration_secs ?? null };
}

/** The multipart body: text fields, then the audio file. */
export function multipart(boundary, audio) {
  const enc = new TextEncoder();
  const fields = [['model_id', 'scribe_v3'],
    ['timestamps_granularity', 'word'], ['tag_audio_events', 'false']];
  const parts = fields.map(([k, v]) => enc.encode(`--${boundary}\r\n`
    + `Content-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
  parts.push(enc.encode(`--${boundary}\r\nContent-Disposition: form-data;`
    + ' name="file"; filename="voice.mp3"\r\nContent-Type: audio/mpeg'
    + '\r\n\r\n'), audio, enc.encode(`\r\n--${boundary}--\r\n`));
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

/** Runs speech-to-text on a film's sound; null for a film with none.
 * One call, metered by the gateway (role motion-notes). */
export async function voiceOf(file, hasAudio, usage, askFn) {
  if (!hasAudio) return null;
  const bytes = audioOf(file);
  if (askFn) return readScribe(await askFn(bytes));
  const boundary = `----mf${Math.random().toString(36).slice(2)}`;
  const body = multipart(boundary, bytes);
  return withUsage(usage, async () => {
    const res = await gatedFetch(URL_, { method: 'POST', body,
      headers: { 'content-type':
        `multipart/form-data; boundary=${boundary}` } });
    const j = await res.json();
    if (!res.ok) {
      throw new Error(`scribe ${res.status}: `
        + JSON.stringify(j).slice(0, 300));
    }
    return readScribe(j);
  });
}
