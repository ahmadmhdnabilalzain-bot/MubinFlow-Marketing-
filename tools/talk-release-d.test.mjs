// The answer to a tool run's held alarm reopens the order's held talks
// where they are filed, by the one way there is, and no others.
import { noteLine } from './lib/usage-watch.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { releaseHeld } from './lib/talk-release.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { held, onNewWork } from './lib/talk-ruling.mjs';
import { keepJson, readKept, settle } from './lib/talks.mjs';

const WORDS = 'The line is back up: write it now.';

/** A talk held on ruled work: the maker was out on both its tries. */
async function heldTalk() {
  const talks = [];
  const run = () => settle(talks, { id: 'copy-review:1',
    channel: 'copy-review', opener: 'creative-director',
    answerer: 'copywriter', about: 'the heading', answer: 'the page',
    spent: true, material: () => 'the page',
    rule: async () => ruled('Say the hour.', false),
    have: async () => had('I have it.'),
    act: onNewWork(() => 'page', async () => {
      // a paid make sent and broken: each is one of the two tries
      noteLine({ callId: `c${Math.random()}`, provider: 'fal' });
      throw new Error('OUTAGE 529');
    }) });
  for (let n = 0; n < 4; n += 1) await run().catch(() => {});
  assert.ok(held(talks[0]));
  return talks[0];
}

test('reopens a held talk wherever the order keeps it', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'release-'));
  const file = path.join(dir, 'docs', 'talks.json');
  keepJson(file, { talks: [await heldTalk()], note: 'kept' });
  fs.writeFileSync(path.join(dir, 'other.json'), 'not json');
  assert.deepEqual(releaseHeld(dir, WORDS, 'account-manager'),
    ['copy-review:1']);
  const after = readKept(file);
  assert.equal(after.note, 'kept');
  assert.ok(!held(after.talks[0]));
  assert.ok(after.talks[0].turns.some((x) => x.text === WORDS
    && x.by === 'account-manager'));
  assert.deepEqual(releaseHeld(dir, WORDS, 'account-manager'), []);
});

test('the website port releases the order the answer names', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'release-'));
  const file = path.join(dir, 'talks.json');
  keepJson(file, { talks: [await heldTalk()] });
  fs.writeFileSync(path.join(dir, 'order.json'), '{}');
  const port = websiteOrderPort('c', { w1: path.join(dir, 'order.json') },
    {}, true);
  await port.release('c', 'w1', { matter: 'copy-review:1', words: WORDS,
    by: 'account-manager' });
  assert.ok(!held(readKept(file).talks[0]));
});
