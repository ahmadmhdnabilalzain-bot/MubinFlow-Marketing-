// The yes walks in parts (paid-yes-testkit.mjs): each road is walked, each
// of its parts is there once, and together they cut at every write.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cutsOf } from './lib/paid-yes-testkit.mjs';

const ROADS = ['film-direct', 'film-loop', 'logo', 'model3d', 'music',
  'picture', 'restyle', 'site-picture', 'speech', 'words'];
const dir = import.meta.dirname;
// a call that runs stands at the start of its line: none in a comment counts
const CALL = /^yesCases\('([\w-]+)'(?:, (\d+), (\d+))?\)/m;
const walked = fs.readdirSync(dir)
  .filter((f) => /^paid-yes-.*\.test\.mjs$/.test(f))
  .map((f) => {
    const [, road, part = '0', of = '1'] = CALL.exec(
      fs.readFileSync(`${dir}/${f}`, 'utf8'));
    return { road, part: Number(part), of: Number(of) };
  });

test('every road is walked, each part of it once', () => {
  assert.deepEqual([...new Set(walked.map((w) => w.road))].sort(), ROADS);
  for (const road of ROADS) {
    const files = walked.filter((w) => w.road === road);
    const { of } = files[0];
    assert.ok(files.every((w) => w.of === of), road);
    assert.deepEqual(files.map((w) => w.part).sort((a, b) => a - b),
      [...Array(of).keys()], road);
  }
});

test('the parts together cut at every write once', () => {
  assert.ok(walked.length > 0, 'no yes walk was found');
  for (const of of new Set(walked.map((w) => w.of))) {
    for (const writes of [1, 7, 40, 331]) {
      const all = [...Array(of).keys()]
        .flatMap((part) => cutsOf(writes, part, of)).sort((a, b) => a - b);
      assert.deepEqual(all, [...Array(writes).keys()].map((n) => n + 1));
    }
  }
});
