// The counting of talk calls: which call belongs to which turn.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { counted } from './talk-probes/calls.mjs';

const turn = (kind, n) => ({ by: 'a', kind, at: `t${n}`, text: `w${n}` });
const talk = (...kinds) => ({ id: 'k', turns: kinds.map(turn) });
const call = { call: 1 };





test('a talk prompt is told apart from a pack using its words', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'count-'));
  const was = process.env.TALK_DIR;
  process.env.TALK_DIR = dir;
  const ask = counted(() => 'ok');
  ask({ system: 'the Lead did not agree. Say in one line what is made' });
  ask({ task: 'Rule on this talk: the two did not agree.' });
  ask({ system: 'Answer: {"settled":true|false,"words":"x"}' });
  if (was === undefined) delete process.env.TALK_DIR;
  else process.env.TALK_DIR = was;
  const got = fs.readFileSync(path.join(dir, 'calls.jsonl'), 'utf8')
    .trim().split('\n').map((l) => JSON.parse(l).talk);
  assert.deepEqual(got, [false, true, true]);
});
