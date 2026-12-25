// The whole film's cost, and what a resumed run counts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { filmCost } from './lib/social-genfilm-cost.mjs';
import { estimate } from './lib/social-genfilm-long.mjs';
import { paidCalls } from './lib/social-genfilm-calls.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cost-'));
const shot = (n, seconds, clip) => ({ entry: { shot: `s${n}`,
  place: 'bakery', side: n % 2 ? 'oven' : 'counter', hardest: n === 2,
  model: 'muse_video_2_0', blender: clip ? { clip } : { none: 'still' } },
plan: { id: `s${n}`, seconds } });
const ROWS = [shot(1, 8), shot(2, 5, 'a'), shot(3, 6, 'b'),
  shot(4, 5, 'c'), shot(5, 6, 'd')];
const LIST = { cast: [{ role: 'baker' }], places: [{ name: 'bakery' }],
  props: [{ name: 'loaves', client: true }, { name: 'peel' },
    { name: 'oven', room: true }], shotList: ROWS.map((r) => r.entry) };

test('4k: a 30 s film costs what every paid line of it adds up to', () => {
  const c = filmCost({ shots: ROWS.map((r) => r.plan), list: LIST });
  // 11 part pictures and the plate 1.60, the test take with its
  // blocking 2.88, shot 1 1.28, 22 s with blocking 7.04
  assert.equal(c.usd, 12.81);
  assert.deepEqual(c.lines, { parts: 1.47, plate: 0.13, testTake: 2.88,
    shots: 8.32, voice: 0 });
});

test('the voice is counted by its characters', () => {
  const line = 'x'.repeat(1000);
  const c = filmCost({ shots: [{ id: 's1', seconds: 5, spoken: true,
    line }] });
  assert.equal(c.lines.voice, 0.08);
});

test('4k: the estimate on the record is the whole film, not one render '
  + 'of its shots', () => {
  const e = estimate(SPOKEN);
  // 7 s: parts 2.54, plate 0.13, take 2.88, shots 2.88 with handles, voice
  assert.equal(Math.round(e.micros / 1e4) / 100, 8.44);
});

test('a resumed run counts no kept shot or voice again', async () => {
  const dir = tmp();
  const run = () => makeGenFilm({ w: { film: SPOKEN },
    plate: Buffer.from('PLATE'), id: 'p1', dir, d: fakePorts([]),
    approved: true });
  const first = await run();
  assert.equal(first.error, undefined);
  const counted = paidCalls(dir, 'p1');
  assert.ok(counted.some((c) => c.what === 'voice' && c.usd > 0));
  await run();
  assert.deepEqual(paidCalls(dir, 'p1'), counted);
});
