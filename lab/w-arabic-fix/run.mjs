// LEDGER 4kg live run of w-arabic-fix: a 10-second Arabic sample made
// with ElevenLabs text-to-speech, laid under a plain picture as a film,
// then the real voiceOf (tools/lib/motion-voice.mjs: fal Scribe v2).
//   MF_JOBS_ROOT=/tmp/jobs NODE_USE_ENV_PROXY=1 \
//     node lab/w-arabic-fix/run.mjs [film.mp4]   (a film: no sample made)
//   ARFIX_SAMPLE=<sample.mp4> reuses a sample made by an earlier run.
// Writes lab/w-arabic-fix/transcript.json: text and figures only.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { voiceOf } from '../../tools/lib/motion-voice.mjs';
import {
  gatedFetch, jobDir, readUsage, spentUsd, withUsage, writeCap,
} from '../../tools/lib/usage.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const JOB = 'INT-arabic-fix';
const TEXT = '\u0645\u0631\u062D\u0628\u0627 \u0628\u0643\u0645 \u0641\u064A '
  + '\u0645\u062E\u0628\u0632 \u0627\u0644\u0635\u0628\u0627\u062D. '
  + '\u0646\u062E\u0628\u0632 \u0643\u0644 \u064A\u0648\u0645 \u062E\u0628'
  + '\u0632\u0627\u064B \u0637\u0627\u0632\u062C\u0627\u064B \u0641\u064A '
  + '\u062F\u0628\u064A\u060C \u0648\u0646\u0641\u062A\u062D \u0645\u0646 '
  + '\u0627\u0644\u0633\u0627\u0628\u0639\u0629 \u0635\u0628\u0627\u062D'
  + '\u0627\u064B \u062D\u062A\u0649 \u0627\u0644\u0639\u0627\u0634\u0631'
  + '\u0629 \u0645\u0633\u0627\u0621\u064B.';
const VOICE = 'CwhRBWXzGAHq8TQ4Fs17';

async function speak(ctx) {
  const res = await withUsage(ctx, () => gatedFetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE}`
    + '?output_format=mp3_44100_64', { method: 'POST',
      headers: { 'content-type': 'application/json', 'xi-api-key': 'x' },
      body: JSON.stringify({ text: TEXT,
        model_id: 'eleven_multilingual_v2',
        language_code: 'ar' }) }));
  if (!res.ok) throw new Error(`tts ${res.status}: ${(await res.text())
    .slice(0, 300)}`);
  return new Uint8Array(await res.arrayBuffer());
}

const norm = (s) => s.replace(/[\u064B-\u065F\u0640.,\u060C\u061F!]/g, '')
  .replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0629/g, '\u0647')
  .split(/\s+/).filter(Boolean);

function overlap(said, heard) {
  const h = [...heard];
  let hit = 0;
  for (const w of said) {
    const i = h.indexOf(w);
    if (i >= 0) { hit++; h.splice(i, 1); }
  }
  return hit / said.length;
}

async function main() {
  const root = process.env.MF_JOBS_ROOT;
  if (!root) throw new Error('set MF_JOBS_ROOT');
  const dir = jobDir(root, JOB);
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 1);
  const ctx = { job: JOB, step: 'live', role: 'motion-notes', root };
  const own = process.env.ARFIX_SAMPLE;
  let film = process.argv[2] ?? own;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arfix-'));
  if (!film) {
    const mp3 = path.join(tmp, 'speech.mp3');
    fs.writeFileSync(mp3, await speak(ctx));
    film = path.join(tmp, 'sample.mp4');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
      'color=c=0x20406a:s=320x240:r=10', '-i', mp3, '-shortest', '-c:v',
      'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', film]);
  }
  const v = await voiceOf(film, true, ctx);
  const spent = spentUsd(readUsage(dir));
  const said = process.argv[2] ? null : norm(TEXT);
  const heard = norm(v.words.map((w) => w.text).join(' '));
  const out = { date: new Date().toISOString().slice(0, 10),
    service: 'fal-ai/elevenlabs/speech-to-text/scribe-v2',
    film: process.argv[2] ? 'a reference film' : 'ElevenLabs TTS sample',
    language: v.language, probability: v.probability, arabic: v.arabic,
    seconds: v.seconds, wordCount: v.words.length,
    text: v.words.map((w) => w.text).join(' '),
    ...(said ? { source: TEXT, wordOverlap: overlap(said, heard) } : {}),
    words: v.words, costUsdAllCalls: spent };
  fs.writeFileSync(path.join(HERE, 'transcript.json'),
    `${JSON.stringify(out, null, 1)}\n`);
  console.log(JSON.stringify({ ...out, words: undefined }, null, 1));
}

main().catch((e) => { console.error(e.stack ?? e); process.exit(1); });
