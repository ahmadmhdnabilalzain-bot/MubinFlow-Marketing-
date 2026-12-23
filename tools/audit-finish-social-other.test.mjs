// A paid film description survives a failed speech step, two parallel
// pieces never share a frame folder, and posting days are Dubai's.
// Stand-ins only; nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { describeVideo } from './lib/motion-gemini.mjs';
import { hashOf, readNote, SECTIONS } from './lib/motion-notes.mjs';
import { postingDays } from './lib/social-order-text.mjs';
import { productCover } from './lib/social-cover.mjs';

const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');
const answer = () => {
  const row = { start: 0, end: 2, what: words(20), direction: words(20),
    speed: words(20), easing: words(20), smooth: true };
  return { timeline: [row], sections: Object.fromEntries(SECTIONS.map((k) =>
    [k, `measured ${words(20)}`])),
  archetypes: [{ kind: 'commercial', from: 0, to: 2 }],
  sheet: Object.fromEntries(['continuity', 'performance', 'cinematography',
    'realism'].map((k) => [k, words(20)])) };
};

test('a description already paid for is kept when speech fails',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'af-note-'));
    const film = path.join(dir, 'c.mp4');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
      'testsrc=size=160x120:rate=10', '-f', 'lavfi', '-i', 'sine', '-t', '2',
      '-pix_fmt', 'yuv420p', film]);
    const short = await describeVideo(film, { usage: {}, date: '2026-12-23',
      root: path.join(dir, 'x'), askFn: async () => ({ answer: answer(),
        model: 'm' }), withVoice: false });
    assert.deepEqual(short.problems ?? [], []);
    await assert.rejects(describeVideo(film, { usage: {}, date: '2026-12-23',
      root: dir, askFn: async () => ({ answer: answer(), model: 'm' }),
      voiceAsk: async () => { throw new Error('speech is down'); } }),
    /speech is down/);
    assert.ok(readNote(hashOf(new Uint8Array(fs.readFileSync(film))), dir));
  });

test('the same animation twice has its own frame folder each time', () => {
  const code = `const { lottieFrames } = await import(
    './tools/lib/social-motion-steps.mjs');
  const fs = await import('node:fs');
  const made = await Promise.all([1, 2].map(() =>
    lottieFrames({ make: 'tick' })));
  console.log(JSON.stringify(made.map((m) => m.dir)));
  for (const m of made) fs.rmSync(m.dir, { recursive: true, force: true });`;
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    '--input-type=module', '-e', code], { encoding: 'utf8', timeout: 200_000,
    cwd: path.resolve(import.meta.dirname, '..') });
  assert.equal(r.status, 0, r.stderr);
  const [one, two] = JSON.parse(r.stdout.trim().split('\n').at(-1));
  assert.notEqual(one, two);
});

test('posting days are counted from the Dubai date', () => {
  // 22:00 UTC on the 23rd is already the 24th in Dubai
  assert.deepEqual(postingDays('2026-12-23T22:00:00Z', 1), ['2026-12-28']);
  assert.deepEqual(postingDays('2026-12-23T08:00:00Z', 1), ['2026-12-25']);
});

test('a screen\'s name and note are words on the cover, never markup',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'af-cover-'));
    const file = path.join(dir, 's.png');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
      'testsrc=size=400x800', '-frames:v', '1', file]);
    let html;
    const browser = { newPage: async () => ({
      setContent: async (h) => { html = h; }, evaluate: async () => {},
      screenshot: async () => Buffer.from('png'), close: async () => {} }) };
    const screen = (id) => ({ id, file, name: '<img src=x> & "co"',
      label: { en: '<script>1</script>' } });
    await productCover({ picture: 'product: a, b, c', browser,
      brand: { screens: ['a', 'b', 'c'].map(screen) } });
    assert.doesNotMatch(html, /<img src=x>|<script>/);
    assert.match(html, /&lt;img src=x&gt; &amp; "co"/);
  });
