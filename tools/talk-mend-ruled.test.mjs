// A ruled fault on the app's look talks (lib/talk-seats.mjs, mendTalk):
// the maker is handed the ruling's words, and only new work acts it.
import { REFUSED } from './lib/ruled-order.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mendTalk } from './lib/talk-seats.mjs';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';

const ORDER = 'Move the ring up.';
const FAULT = 'The ring is clipped.';
const up = { rule: async () => ruled(ORDER, false), have: async () => had('I '
  + 'have it.'), reread: async () => ({ settled: false, words: FAULT }),
  holds: async () => `1. ${FAULT}` };

/** One run over a fault that stands; `made(list)` is what the maker
 * gives back, `seen()` what the opener reads after it. */
async function run(made, seen = () => [FAULT]) {
  const talks = jobTalks();
  const lists = [];
  await mendTalk(talks, { id: 'J/screens', channel: 'app-look', up,
    opener: 'creative-director', answerer: 'graphic-designer',
    points: [FAULT], look: async () => seen(lists), save: () => {},
    remake: async (list) => { lists.push(list); return made(list); } });
  return { talk: talks[0], lists };
}
const handed = (lists) => lists.some((l) => l.some((x) =>
  String(x).startsWith(`${ORDER}\n\n${REFUSED}\n`)));

test('a maker that changes nothing is handed the ruling, not acted',
  async () => {
    for (const made of [() => undefined,
      () => ({ version: 'v1', file: 'screens' })]) {
      const { talk, lists } = await run(made);
      assert.ok(handed(lists), 'the ruling never reached the maker');
      assert.equal(talk.stands, false);
      assert.equal(talk.acted, undefined);
    }
  });

test('a new version on the ruling acts it', async () => {
  let n = 0;
  const { talk } = await run(() => ({ version: `v${n += 1}`, file: 's' }));
  assert.ok(talk.acted);
});

test('with no version, faults that read otherwise are new work',
  async () => {
    const seen = (lists) => (handed(lists) ? [] : [FAULT]);
    const { talk } = await run(() => undefined, seen);
    assert.ok(talk.acted);
  });
