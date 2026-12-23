#!/usr/bin/env node
// The live proof of the captions step (W-CAPTIONS): a spoken clip made
// by a local text-to-speech (espeak-ng), heard by the real local engine
// (faster-whisper), written as SRT and ASS (pysubs2), set to the
// platform level (two-pass loudnorm) and burned into a plain film at
// 9:16, 4:5 and 1:1, with the Arabic clip too. Free, local, no order.
// Usage: CAPTIONS_PYTHON=<python with the pins> node --import tsx
//   tools/captions-live.mjs [outDir]
// Files go to docs/verification/captions/, the notes to
// docs/verification/captions.txt. Arabic is run twice: the engine's own
// answer, and a saved word list in place of it (the synthetic Arabic
// voice is not one the engine understands), each labelled as such.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { makeCaptions, pythonOf } from './lib/captions-run.mjs';
import { RATIOS, FONTS } from './lib/captions-spec.mjs';
import { say } from './lib/captions-live-say.mjs';

const root = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const out = path.resolve(args.find((a) => !a.startsWith('--'))
  ?? path.join(root, 'docs/verification/captions'));
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'captions-live-'));
fs.mkdirSync(out, { recursive: true });
const run = (cmd, a, o = {}) => {
  const r = spawnSync(cmd, a, { encoding: 'utf8', ...o });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${r.stderr}`);
  return r.stdout;
};

const EN = 'Dubai summer sale starts today. Everything is half price at '
  + 'our new store in Dubai Marina, but only until Friday night. Visit '
  + 'us this week and bring a friend. Free parking is available all day.';
const AR = JSON.parse(fs.readFileSync(new URL(
  './fixtures/captions-live-sample-ar.json', import.meta.url),
  'utf8')).text.join(' ');
run('espeak-ng', ['-v', 'en-us', '-s', '145', '-w',
  path.join(work, 'voice-en.wav'), EN]);
run('espeak-ng', ['-v', 'ar', '-s', '130', '-w',
  path.join(work, 'voice-ar.wav'), AR]);

/** A plain film of `secs` at `ratio`, with the safe margins drawn as
 * thin guide lines so the caption's place can be seen against them. */
function film(ratio, secs, file) {
  const r = RATIOS[ratio];
  const { top, bottom, left, right } = r.safe;
  const box = (x, y, w, h) => `drawbox=x=${x}:y=${y}:w=${w}:h=${h}:`
    + 'color=white@0.35:t=3';
  const [x0, y0] = [Math.round(left * r.width), Math.round(top * r.height)];
  const w = r.width - x0 - Math.round(right * r.width);
  const h = r.height - y0 - Math.round(bottom * r.height);
  run('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
    `color=c=0x1d3557:s=${r.width}x${r.height}:r=30:d=${secs}`, '-vf',
    `${box(x0, y0, w, h)},format=yuv420p`, '-c:v', 'libx264', file]);
}

const dur = (f) => Number(run('ffprobe', ['-v', 'error', '-show_entries',
  'format=duration', '-of', 'csv=p=0', f]).trim());
const results = [];
const cap = async (id, lang, ratio, audio, recorded) => {
  const secs = Math.ceil(dur(path.join(work, audio))) + 1;
  const f = path.join(work, `${id}-film.mp4`);
  film(ratio, secs, f);
  const r = await makeCaptions({ captions: { lang, audio, ratio,
    model: 'small' }, dir: work, id, film: f, recorded, tmp: work });
  if (r.error) throw new Error(`${id}: ${r.error}`);
  for (const n of r.files.filter((x) => !x.endsWith('.mp4')
    && !x.endsWith('.m4a'))) fs.copyFileSync(path.join(work, n),
    path.join(out, n));
  results.push({ id, lang, ratio, record: r.record, stub: !!recorded });
};
for (const ratio of Object.keys(RATIOS)) {
  await cap(`en-${ratio.replace(':', 'x')}`, 'en', ratio, 'voice-en.wav');
}
await cap('ar-9x16', 'ar', '9:16', 'voice-ar.wav');
await cap('ar-stub-9x16', 'ar', '9:16', 'voice-ar.wav', path.join(root,
  'tools/fixtures/captions-words-ar.json'));
fs.copyFileSync(path.join(work, 'voice-en.wav'), path.join(out,
  'voice-en.wav'));
fs.copyFileSync(path.join(work, 'voice-ar.wav'), path.join(out,
  'voice-ar.wav'));
await say({ out, results, EN, AR, root, FONTS,
  versions: run(pythonOf(), ['-c', 'import faster_whisper, pysubs2, av;'
    + 'print(faster_whisper.__version__, pysubs2.__version__, '
    + 'av.__version__)']).trim() });
fs.rmSync(work, { recursive: true, force: true });
