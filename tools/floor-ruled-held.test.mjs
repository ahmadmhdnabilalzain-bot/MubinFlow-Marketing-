// A piece the manager ruled against goes to its maker; only the judge's
// reading of the new piece ends it, and no pass alone does.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { finish } from './floor-gate.mjs';
import { reopenAny } from './talk-reopen.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { pointedText } from './lib/points-testkit.mjs';
import { passes } from './lib/talk-state.mjs';

const { marketingTalkHeld, marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/index.ts');

const tmp = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-ruled-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};

async function ruled(t, takes = false) {
  const dir = tmp(t);
  const shelf = talkShelf(dir);
  const asked = [];
  const seats = judgeSeats({ job: 'INT-x', ask: async (role, task) => {
    asked.push(task);
    if (task.includes('work on it once more')) {
      return JSON.stringify({ takes, words: 'Cutting it.' });
    }
    return task.includes('did not agree')
      ? pointedText('{"stands": false, "words": "Cut the second panel."}')
      : pointedText('{"confirmed": true, "words": "I have it."}');
  } });
  const judge = (n, more) => marketingTalkJudged(shelf, { id: 'f1',
    client: 'c', channel: 'floor-judge', opener: 'creative-director',
    answerer: 'web-developer', at: `2026-01-0${n}T00:00:00Z`,
    open: 'Still crowded.', words: 'Still crowded.', ...more }, seats);
  let talk;
  for (let n = 1; n <= 4; n += 1) {
    talk = await judge(n, n > 1 ? { mended: 'I moved it.' } : {});
  }
  assert.equal(talk.stands, false);
  return { judge, talk, dir, shelf, seats, asked };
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

const verdict = (talk) => ({ jobNumber: 'INT-x', outcome: 'pass',
  round: 5, oursOverall: 9, costUsd: 0, summary: { ours: 9, best: 8 }, falls:
    [], reskin: [], talk });
const PASS = { open: null, words: 'Clear now.', mended: 'I cut it.',
  handed: 'I cut it.' };

test('ruled against: the maker is asked and the new piece judged',
  async (t) => {
    const s = await ruled(t, true);
    assert.match(s.asked.at(-1), /work on it once more[^]*second panel/);
    const same = await s.judge(5, { open: null, words: 'Clear now.' });
    assert.equal(same.acted, undefined);
    const next = await s.judge(6, PASS);
    assert.ok(next.acted);
    assert.ok(next.turns.some((x) => x.by === 'creative-director'
      && x.text === 'Clear now.'));
    assert.equal(passes(verdict(next)), true);
  });

test('still bad: held with one row, reopened by a person, tried again',
  async (t) => {
    const s = await ruled(t, true);
    const jobs = tmp(t);
    const had = process.env.MF_JOBS_ROOT;
    process.env.MF_JOBS_ROOT = jobs;
    t.after(() => {
      if (had === undefined) delete process.env.MF_JOBS_ROOT;
      else process.env.MF_JOBS_ROOT = had;
    });
    const row = path.join(jobs, 'internal', 'INT-x', 'people',
      'held.json');
    const out = path.join(s.dir, 'v.json');
    const a = { out, kind: 'page', subject: 'v1', job: 'INT-x' };
    const orderFile = path.join(s.dir, 'order.json');
    fs.writeFileSync(orderFile, JSON.stringify({ sector: 'software' }));
    finish(a, { ...verdict(s.talk), orderFile });
    // the piece is waited for: it has its row already (a job may have no
    // clock to file it later)
    assert.equal(JSON.parse(fs.readFileSync(row, 'utf8')).length, 1);
    const bad = await s.judge(5, { mended: 'I moved it.' });
    finish(a, { ...verdict(bad), orderFile });
    finish(a, { ...verdict(bad), orderFile });
    const rows = JSON.parse(fs.readFileSync(row, 'utf8'));
    assert.equal(rows.length, 1);
    assert.deepEqual([rows[0].kind, rows[0].matter, rows[0].to],
      ['held', 'f1', 'account-manager']);
    assert.match(rows[0].why, /Cut the second panel/);

    const free = (words) => reopenAny(
      { file: out, words, by: 'account-manager' }, s.seats);
    await assert.rejects(free(' '), /needs the words/);
    await free('Show it once more.');
    assert.match(s.asked.at(-1), /Show it once more\./);
    const next = await s.judge(6, PASS);
    assert.ok(next.acted);
    await assert.rejects(free('again'), /not held/);
    process.exitCode = 0;
  });

test('a maker that will not take the ruling is held at once', async (t) => {
  const s = await ruled(t, false);
  assert.equal((await s.judge(5, PASS)).acted, undefined);
});
