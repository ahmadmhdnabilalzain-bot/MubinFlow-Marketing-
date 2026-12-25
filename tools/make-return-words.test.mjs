// The make-return channel (org/talk-channels.json): a new version is a fact
// of code; what a signer says of it is the signer's own words.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { returned } from './lib/make-talk.mjs';
import { talksAt } from './lib/talk-seats.mjs';

const world = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'make-'));
  const file = talksAt(path.join(dir, 'talks.json'));
  return (words) => returned({ file, artifact: 'brief',
    signer: 'creative-director',
    maker: 'copywriter', words });
};

test('a new version handed over is an event, nobody said', async () => {
  const back = world();
  await back(['The date is wrong.']);
  const t = await back(['The date is still wrong.']);
  assert.deepEqual(t.turns.filter((x) => x.kind !== 'event')
    .map((x) => [x.kind, x.text]),
  [['ask', 'The date is wrong.'], ['again', 'The date is still wrong.']]);
  assert.ok(t.turns.some((x) => x.kind === 'event'));
});

test('a return with no words is refused, none written for it', async () => {
  await assert.rejects(world()([]), /gave no words/);
});
