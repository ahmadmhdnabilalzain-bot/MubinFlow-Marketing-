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
const CALL = new RegExp('killTests\\(\'(\\w+)\', \\[\'([\\w-]+)\'\\]'
  + '(?:, (\\d+), (\\d+))?\\)');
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
  for (const of of new Set(walked.map((w) => w.of))) {
    const all = [...Array(of).keys()].flatMap((part) => [...Array(60)
      .keys()].flatMap((batch) => pointsFrom(part, of, batch)));
    const first = all.filter((n) => n <= 300).sort((a, b) => a - b);
    assert.deepEqual(first, [...Array(300).keys()].map((n) => n + 1));
  }
});
