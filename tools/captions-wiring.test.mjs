// The captions option of a reel (W-CAPTIONS): the order can set it, a
// bad one is refused in words before any render, and a real render of
// a reel with the option on gives the caption files, the sound at the
// platform level and the burned film, in English and in Arabic. The
// speech engine is a saved answer (no model download); everything else
// is real. A test here fails when the order cannot reach the step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { missingNeeds, needText } from './lib/py-need.mjs';

const root = new URL('..', import.meta.url).pathname;
// the caption writer runs on the real python (CAPTIONS_PYTHON), which
// needs pysubs2, and the reel needs the studio's fonts: a machine
// without either is told so, not left to fail on a missing file
const miss = missingNeeds(process.env.CAPTIONS_PYTHON || 'python3',
  ['pysubs2'], { fonts: true });
const r = miss.length ? { status: 1, stderr: needText(miss) }
  : spawnSync(process.execPath, ['--import', 'tsx',
    'tools/lib/captions-wiring-cases.mjs'], { cwd: root,
    encoding: 'utf8', timeout: 900_000 });
const parsed = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;
// every case below reads the run; a run that did not happen says why
const run = () => assert.ok(parsed, miss.length ? needText(miss)
  : `the cases did not run: ${r.stderr}`) ?? parsed;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('the writer is told the captions option', () => {
  assert.equal(run().catalogue, true);
});
test('a bad captions option is refused in words before any render', () => {
  const x = run().refusals;
  assert.deepEqual(x.ok, []);
  assert.match(x.lang[0], /no caption font for the Deva script/);
  assert.match(x.audio[0], /plain file name/);
  assert.match(x.ratio[0], /ratio 4:5 does not fit this film/);
  assert.deepEqual(x.ratioNoBurn, []);
  assert.match(x.key[0], /no key "font"/);
  assert.match(x.shape[0], /captions is \{ lang/);
});
test('an English reel gets caption files, level sound and a burn', () => {
  const e = run().en;
  assert.equal(e.err, undefined);
  assert.deepEqual(e.uses, { component: 'geo-route', captions: 'en' });
  assert.deepEqual(e.steps, ['captions']);
  assert.deepEqual(e.more, ['en-captions.srt', 'en-captions.ass',
    'en-voice-normalised.m4a', 'en-captioned.mp4',
    'en-captions-frame.png']);
  assert.equal(e.engine, 'faster-whisper');
  assert.match(e.writer, /^pysubs2 /);
  assert.ok(e.captions >= 2);
  assert.equal(e.within, true);
  assert.ok(Math.abs(e.lufs + 14) <= 1 && e.truePeak <= -0.9);
  assert.equal(e.mp4 && e.frame, true);
  assert.deepEqual(run().enAss, { inter: true, bottom: true });
});
test('an Arabic reel is written right to left, Encoding 178', () => {
  assert.deepEqual(run().ar, { ok: true, within: true, noto: true,
    enc: true });
});
test('a missing voice-over is reported in words, the film stands', () => {
  assert.match(run().missing,
    /voice-over "missing.wav" is not beside the film/);
});
