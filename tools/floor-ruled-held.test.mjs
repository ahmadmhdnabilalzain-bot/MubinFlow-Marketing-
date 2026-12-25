// A piece the manager ruled against stays held at the floor gates: a later
// passing verdict neither opens a talk over the ruling nor exits 0.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { finish } from './floor-gate.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { passes } from './lib/talk-state.mjs';

const { marketingTalkHeld, marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/index.ts');

const tmp = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-ruled-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};

async function ruled(t) {
  const shelf = talkShelf(tmp(t));
  const seats = judgeSeats({ job: 'INT-x', ask: async (role, task) =>
    (task.includes('did not agree')
      ? '{"stands": false, "words": "Cut the second panel."}'
      : '{"confirmed": true, "words": "I have it."}') });
  const judge = (n, more) => marketingTalkJudged(shelf, { id: 'f1',
    client: 'c', channel: 'floor-judge', opener: 'creative-director',
    answerer: 'web-developer', at: `2026-01-0${n}T00:00:00Z`,
    open: 'Still crowded.', words: 'Still crowded.', ...more }, seats);
  let talk;
  for (let n = 1; n <= 4; n += 1) {
    talk = await judge(n, n > 1 ? { mended: 'I moved it.' } : {});
  }
  assert.equal(talk.stands, false);
  return { judge, talk };
}

test('a passing verdict does not replace a ruled talk', async (t) => {
  const s = await ruled(t);
  const later = await s.judge(5, { open: null, words: 'Clear now.',
    mended: 'I cut it.', handed: 'I cut it.' });
  assert.equal(later.stands, false);
  assert.equal(later.acted, undefined);
  assert.ok(marketingTalkHeld([later]));
});

test('floor-gate exits 3 on a pass whose talk is ruled against',
  async (t) => {
    const { talk } = await ruled(t);
    const v = { outcome: 'pass', round: 2, oursOverall: 9, costUsd: 0,
      summary: { ours: 9, best: 8 }, falls: [], reskin: [], talk };
    assert.equal(passes(v), false);
    finish({ out: path.join(tmp(t), 'v.json'), kind: 'page',
      subject: 'v1' }, v);
    assert.equal(process.exitCode, 3);
    process.exitCode = 0;
    assert.equal(passes({ ...v, talk: undefined }), true);
    assert.equal(passes({ ...v, outcome: 'fail', talk: undefined }), false);
  });
