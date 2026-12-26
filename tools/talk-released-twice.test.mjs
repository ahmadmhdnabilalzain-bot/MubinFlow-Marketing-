// A released talk whose side asks twice after the release is held again;
// it must not fall out of the confirmation with nothing.
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ruled } from './lib/had-testkit.mjs';
import { held, reopen } from './lib/talk-ruling.mjs';
import { settle } from './lib/talks.mjs';

const asks = JSON.stringify({ confirmed: false, words: 'Which line?' });
const spec = (talks) => ({ id: 't/1', channel: 'module-review',
  opener: 'quality-reviewer', answerer: 'web-developer', about: 'x',
  again: async () => 'the same', rule: async () => ruled('Keep it.'),
  material: () => 'the page under review',
  read: async () => ({ settled: false, words: 'Not mended.' }),
  have: async () => asks, talks });

test('a side that asks twice after a release is held, not a crash',
  async () => {
    const talks = [];
    await settle(talks, spec(talks));
    assert.ok(held(talks[0]), 'held before the release');
    talks[0] = reopen(talks[0], 'Ask again.');
    await settle(talks, spec(talks));
    assert.ok(held(talks[0]), 'held again after the release');
  });
