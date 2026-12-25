// A piece the manager ruled against stays held at the floor gates: a later
// passing verdict neither opens a talk over the ruling nor exits 0.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { finish, main } from './floor-gate.mjs';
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
  const dir = tmp(t);
  const shelf = talkShelf(dir);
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
  return { judge, talk, dir, shelf };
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

const verdict = (talk) => ({ outcome: 'pass', round: 5, oursOverall: 9,
  costUsd: 0, summary: { ours: 9, best: 8 }, falls: [], reskin: [], talk });

test('a ruled piece files one held row and is reopened by a person',
  async (t) => {
    const s = await ruled(t);
    const jobs = tmp(t);
    const had = process.env.MF_JOBS_ROOT;
    process.env.MF_JOBS_ROOT = jobs;
    t.after(() => {
      if (had === undefined) delete process.env.MF_JOBS_ROOT;
      else process.env.MF_JOBS_ROOT = had;
    });
    const out = path.join(s.dir, 'v.json');
    const a = { out, kind: 'page', subject: 'v1', job: 'INT-x' };
    finish(a, verdict(s.talk));
    finish(a, verdict(s.talk));
    const rows = JSON.parse(fs.readFileSync(
      path.join(jobs, 'INT-x', 'people', 'held.json'), 'utf8'));
    assert.equal(rows.length, 1);
    assert.deepEqual([rows[0].kind, rows[0].matter, rows[0].to],
      ['held', 'f1', 'account-manager']);
    assert.match(rows[0].why, /Cut the second panel/);

    await assert.rejects(main(['reopen', '--out', out, '--words', ' ']),
      /needs the words/);
    await main(['reopen', '--out', out, '--words', 'Show it once more.']);
    const freed = await s.shelf.get('f1');
    assert.equal(freed.turns.at(-1).text, 'Show it once more.');

    const next = await s.judge(6, { open: null, words: 'Clear now.',
      mended: 'I cut it.', handed: 'I cut it.' });
    assert.equal(next.stands, undefined);
    assert.equal(next.state, 'confirmed');
    assert.ok(next.turns.some((x) => x.text.includes('Show it once more.')));
    assert.ok(next.turns.some((x) => x.text.includes('Cut the second')));
    process.exitCode = 0;
  });
