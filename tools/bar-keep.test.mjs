// The blind bar test pays once for the same judged bytes and prompt: the
// fresh five and the judge's ranking are kept by their hash. Stand-ins.
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { freshConcepts } from './lib/bar-fresh.mjs';
import { barJudge, seatModel } from './lib/bar-judge.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'bar-keep-'));
const ensure = async () => {};
const RANK = JSON.stringify({ setRanks: ['A', 'B'],
  conceptRanks: ['A1', 'B1'], reasons: { A: 'r', B: 's' } });
const INPUT = { sets: { ours: ['x'], fresh: ['y'] }, seed: 3,
  vision: 'a shop', job: 'INT-keep', service: 'website' };
const answering = (...texts) => {
  const d = { asked: 0, ensure };
  d.ask = async () => {
    d.asked += 1;
    return { text: texts[Math.min(d.asked, texts.length) - 1],
      costUsd: 0.5 };
  };
  return d;
};

test('the same five are judged once; a changed one again', async () => {
  const keep = tmp();
  const d = answering(RANK);
  const first = await barJudge({ ...INPUT, keep }, d);
  const again = await barJudge({ ...INPUT, keep }, d);
  assert.equal(d.asked, 1);
  assert.deepEqual(again.setOrder, first.setOrder);
  assert.deepEqual([first.costUsd, again.costUsd], [0.5, 0]);
  await barJudge({ ...INPUT, keep, sets: { ours: ['z'], fresh: ['y'] } }, d);
  assert.equal(d.asked, 2);
});

test('the pictures judged are part of what was judged', async () => {
  const keep = tmp();
  const d = answering(RANK);
  const shot = (s) => ({ ours: [[{ name: 'a.png', type: 'image/png',
    bytes: Buffer.from(s), path: path.join(tmp(), 'a.png') }]] });
  const judge = (s) => barJudge({ ...INPUT, keep, pictures: shot(s) }, d);
  await judge('one');
  await judge('one');
  assert.equal(d.asked, 1);
  await judge('two');
  assert.equal(d.asked, 2);
});

test('an unreadable ranking or another model is not kept', async () => {
  const keep = tmp();
  const d = answering('no ranking', RANK);
  await assert.rejects(barJudge({ ...INPUT, keep }, d), /JSON/);
  await barJudge({ ...INPUT, keep }, d);
  assert.equal(d.asked, 2);
  const other = { ensure, ask: async () => ({ text: RANK, model: 'x' }) };
  await assert.rejects(barJudge({ ...INPUT, keep: tmp(), seed: 4 }, other),
    new RegExp(seatModel()));
});

test('the fresh five are made once for the same site and words', async () => {
  const keep = tmp();
  const d = answering('five ideas');
  const input = { siteUrl: 'https://x.ae', vision: 'v', keep,
    job: 'INT-keep', service: 'website' };
  const a = await freshConcepts(input, d);
  const b = await freshConcepts(input, d);
  assert.equal(d.asked, 1);
  assert.deepEqual([b.text, b.costUsd, a.costUsd], ['five ideas', 0, 0.5]);
  await freshConcepts({ ...input, vision: 'w' }, d);
  assert.equal(d.asked, 2);
});
