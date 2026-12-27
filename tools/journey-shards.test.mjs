// The journey shards: every journey file runs in exactly one, none is
// timed that is not there, and the check's matrix asks for every shard.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { splitByTime } from './lib/journey-shards.mjs';

const root = new URL('..', import.meta.url);
const read = (p) => fs.readFileSync(new URL(p, root), 'utf8');
const files = fs.readdirSync(new URL('tests/journeys', root))
  .filter((f) => f.endsWith('.test.ts')).map((f) => `tests/journeys/${f}`);
const times = JSON.parse(read('tests/journeys/times.json'));
const job = read('.github/workflows/check.yml').split('\n  journeys:\n')[1];
const matrix = /shard: \[([\d, ]+)\]/.exec(job)[1];
const count = /--shard=\$\{\{ matrix\.shard \}\}\/(\d+)/.exec(job)[1];
const shards = splitByTime(files, times, Number(count));

test('the matrix asks for every shard', () => {
  assert.deepEqual(matrix.split(',').map(Number),
    Array.from({ length: Number(count) }, (_, i) => i + 1));
});
test('every journey file runs in exactly one shard', () => {
  assert.deepEqual(shards.flat().sort(), [...files].sort());
});
test('no time is kept for a journey that is not there', () => {
  assert.deepEqual(Object.keys(times).filter((f) => !files.includes(f)), []);
});
test('no shard is more than ten minutes over the longest journey', () => {
  const sum = (s) => s.reduce((n, f) => n + (times[f] ?? 60), 0);
  const longest = Math.max(...files.map((f) => times[f] ?? 60));
  assert.equal(shards.length, Number(count));
  for (const s of shards) assert.ok(sum(s) <= longest + 600, `${sum(s)}s`);
});
test('longest first, each to the lightest shard', () => {
  assert.deepEqual(splitByTime(['a', 'b', 'c', 'd'],
    { a: 1, b: 9, c: 5, d: 4 }, 2), [['b', 'a'], ['c', 'd']]);
});
