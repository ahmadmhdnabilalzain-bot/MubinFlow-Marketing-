// The captions option of a reel (W-CAPTIONS): the order can set it, a
// bad one is refused in words before any render, and a real render of
// a reel with the option on gives the caption files, the sound at the
// platform level and the burned film, in English and in Arabic. The
// speech engine is a saved answer (no model download); everything else
// is real. A test here fails when the order cannot reach the step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/captions-wiring-cases.mjs'], { cwd: root,
  encoding: 'utf8', timeout: 900_000 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('the writer is told the captions option', () => {
  assert.equal(got.catalogue, true);
});
test('a bad captions option is refused in words before any render', () => {
  const x = got.refusals;
  assert.deepEqual(x.ok, []);
  assert.match(x.lang[0], /"en" or "ar"; no other language/);
  assert.match(x.audio[0], /plain file name/);
  assert.match(x.ratio[0], /ratio 4:5 does not fit this film/);
  assert.deepEqual(x.ratioNoBurn, []);
  assert.match(x.key[0], /no key "font"/);
  assert.match(x.shape[0], /captions is \{ lang/);
});
test('an English reel gets caption files, level sound and a burn', () => {
  const e = got.en;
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
  assert.deepEqual(got.enAss, { inter: true, bottom: true });
});
test('an Arabic reel is written right to left, Encoding 178', () => {
  assert.deepEqual(got.ar, { ok: true, within: true, noto: true,
    enc: true });
});
test('a missing voice-over is reported in words, the film stands', () => {
  assert.match(got.missing, /voice-over "missing.wav" is not beside the film/);
});
