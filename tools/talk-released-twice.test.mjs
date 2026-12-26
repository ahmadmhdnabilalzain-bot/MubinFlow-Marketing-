// A released talk whose side asks twice after the release is held again;
// it must not fall out of the confirmation with nothing.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { ruled } from './lib/had-testkit.mjs';
import { held, reopen } from './lib/talk-ruling.mjs';
import { talkRow } from './lib/talk-row.mjs';
import { settle } from './lib/talks.mjs';

const asks = JSON.stringify({ confirmed: false, words: 'Which line?' });
const spec = (talks) => ({ id: 't/1', channel: 'module-review',
  opener: 'quality-reviewer', answerer: 'web-developer', about: 'x',
  material: () => 'The page as it stands.',
  again: async () => 'the same', rule: async () => ruled('Keep it.'),
  read: async () => ({ settled: false, words: 'Not mended.' }),
  have: async () => asks, talks });

const jobs = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'team-list-'));
  process.env.MF_JOBS_ROOT = root;
  return () => JSON.parse(fs.readFileSync(path.join(root, 'held.json'),
    'utf8'));
};

test('a side that asks twice after a release is held, not a crash',
  async () => {
    const rows = jobs();
    const talks = [];
    await settle(talks, spec(talks));
    assert.ok(held(talks[0]), 'held before the release');
    talks[0] = reopen(talks[0], 'Ask again.');
    await settle(talks, spec(talks));
    assert.ok(held(talks[0]), 'held again after the release');
    // no road placed the list: one row on the team's own list
    assert.deepEqual(rows().map((r) => [r.order, r.matter, r.talk]),
      [['job unknown', 't/1', 't/1']]);
  });

test('a talk filed nowhere is on the team list before it is refused',
  () => {
    const rows = jobs();
    const talk = { id: 'x/1', channel: 'pair-judge', asker: 'copywriter',
      to: 'creative-director', turns: [{ kind: 'question',
        by: 'copywriter', text: 'Is it usable?' }] };
    assert.throws(() => talkRow(talk), /tells nobody/);
    assert.deepEqual(rows().map((r) => r.matter), ['x/1']);
  });
