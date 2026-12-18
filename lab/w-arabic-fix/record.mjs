// Records the raw fal Scribe v2 answer for the Arabic sample of run.mjs
// into tools/fixtures/fal-scribe-v2-arabic.json (the sample is our own
// ElevenLabs text-to-speech, not rival media). `text` is dropped: the
// test joins it from the words, which keeps every line under 80.
//   MF_JOBS_ROOT=... NODE_USE_ENV_PROXY=1 ARFIX_SAMPLE=<sample.mp4> \
//     node lab/w-arabic-fix/record.mjs
import fs from 'node:fs';
import { audioOf } from '../../tools/lib/motion-voice.mjs';
import { scribeRun } from '../../tools/lib/fal-scribe.mjs';
import {
  jobDir, withUsage, writeCap,
} from '../../tools/lib/usage.mjs';

const root = process.env.MF_JOBS_ROOT;
const JOB = 'INT-arabic-fix';
const dir = jobDir(root, JOB);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 1);
const ctx = { job: JOB, step: 'record', role: 'motion-notes', root };
const raw = await withUsage(ctx, () => scribeRun(
  audioOf(process.env.ARFIX_SAMPLE)));
const { text, ...rest } = raw;
const out = { note: 'fal scribe-v2 answer for our own Arabic TTS sample, '
  + '2026-12-18', ...rest };
fs.writeFileSync('tools/fixtures/fal-scribe-v2-arabic.json',
  `${JSON.stringify(out, null, 1)}\n`);
console.log(`words ${raw.words.length}, language ${raw.language_code}`);
