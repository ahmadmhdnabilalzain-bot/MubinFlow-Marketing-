// The kill walk in parts (preview-kill-kit.mjs): each story has its files,
// their parts are each there once, and together they walk every write.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pointsFrom } from './lib/preview-kill-kit.mjs';

const STORIES = { concept: ['pass', 'refused', 'silent-talk', 'door-pass',
  'door-refused'], card: ['pass', 'refused', 'silent-talk', 'lost',
  'lost-first', 'door-pass', 'door-refused'] };
const dir = import.meta.dirname;
// a call that runs stands at the start of its line: none in a comment counts
const CALL = new RegExp('^killTests\\(\'(\\w+)\', \\[\'([\\w-]+)\'\\]'
  + '(?:, (\\d+), (\\d+))?\\)', 'm');
const walked = fs.readdirSync(dir).filter((f) => /^preview-kill-c[oa]/
  .test(f)).map((f) => {
  const [, kind, story, part = '0', of = '1'] = CALL.exec(
    fs.readFileSync(path.join(dir, f), 'utf8'));
  return { kind, story, part: Number(part), of: Number(of) };
});

test('every story is walked, each part of it once', () => {
  for (const [kind, stories] of Object.entries(STORIES)) {
    for (const story of stories) {
      const files = walked.filter((w) => w.kind === kind
        && w.story === story);
      const of = files[0]?.of;
      assert.deepEqual(files.map((w) => w.part).sort(), [...Array(of ?? 1)
        .keys()], `${kind} ${story}`);
      assert.ok(files.every((w) => w.of === of), `${kind} ${story}`);
    }
  }
  assert.equal(walked.length, new Set(walked.map((w) => JSON.stringify(w)))
    .size);
});

test('the parts together walk every point once', () => {
  const counts = new Set(walked.map((w) => w.of));
  assert.ok(counts.size > 0, 'no walk was found to check');
  for (const of of counts) {
    const all = [...Array(of).keys()].flatMap((part) => [...Array(100)
      .keys()].flatMap((batch) => pointsFrom(part, of, batch)));
    const first = all.filter((n) => n <= 600).sort((a, b) => a - b);
    assert.deepEqual(first, [...Array(600).keys()].map((n) => n + 1));
  }
});

test('each part of the release walk is there once', () => {
  const files = fs.readdirSync(dir).filter((f) => /^preview-release-kill-/
    .test(f)).map((f) => /^releaseKill\('(\w+)', (\d+), (\d+)\)/m.exec(
    fs.readFileSync(path.join(dir, f), 'utf8')).slice(1).join(' '));
  const parts = (kind, of) => [...Array(of).keys()]
    .map((part) => `${kind} ${part} ${of}`);
  assert.deepEqual(files.sort(), [...parts('card', 4),
    ...parts('concept', 8)]);
});

test('a paid road dealt over files has each part once', () => {
  const calls = fs.readdirSync(dir).filter((f) => /^paid-kill-/.test(f))
    .map((f) => /^killCases\('([\w-]+)'(?:, (\d+), (\d+))?\)/m.exec(
      fs.readFileSync(path.join(dir, f), 'utf8')));
  const parts = Object.groupBy(calls, (c) => c[1]);
  assert.ok(Object.keys(parts).length >= 10);
  for (const [road, list] of Object.entries(parts)) {
    const of = Number(list[0][3] ?? 1);
    assert.deepEqual(list.map((c) => Number(c[2] ?? 0)).sort(),
      [...Array(of).keys()], road);
    assert.ok(list.every((c) => Number(c[3] ?? 1) === of), road);
  }
});
