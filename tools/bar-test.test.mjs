// The blind bar test (LEDGER 4qn): stubs only, no paid call.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  FRESH_SYSTEM, FRESH_TASK_CAP, freshConcepts, freshTask,
} from './lib/bar-fresh.mjs';
import { barJudge, blindSets, judgeTask } from './lib/bar-judge.mjs';

const sets = { ours: ['ALPHA-1 text', 'ALPHA-2 text'],
  fresh: ['BRAVO-1 text', 'BRAVO-2 text'], leaders: ['CHARLIE-1 text'] };
const seat = JSON.parse(fs.readFileSync(new URL('../org/runtime.json',
  import.meta.url), 'utf8')).models['creative-director'];
const ens = async () => {};
const base = { job: 'INT-bar', vision: 'the strongest tech company',
  siteUrl: 'https://mubinflow.ae', seed: 7 };

/** A judge stub that ranks by the marker text each concept carries. */
function ranker(first, firstConcept) {
  return async ({ task }) => {
    const label = (m) => new RegExp(`### ([A-Z]\\d)\\n${m}`).exec(task)[1];
    const l = (k) => label(k)[0];
    const kinds = ['ALPHA', 'BRAVO', 'CHARLIE'];
    const order = [first, ...kinds.filter((k) => k !== first)];
    const ids = [...task.matchAll(/### ([A-Z]\d)/g)].map((m) => m[1]);
    const top = label(firstConcept);
    const rest = ids.filter((i) => i !== top);
    return { model: seat, costUsd: 0.1, text: JSON.stringify({
      setRanks: order.map((k) => l(`${k}-1`)),
      conceptRanks: [top, ...rest], reasons: { A: 'x' } }) };
  };
}

test('4qn: the fresh prompt carries no repository knowledge', async () => {
  let got;
  await freshConcepts({ ...base, siteText: 'We build software.' },
    { ask: async (q) => { got = q; return { text: 'c', model: seat }; } });
  assert.equal(got.system, FRESH_SYSTEM);
  assert.ok(got.task.length < FRESH_TASK_CAP);
  assert.match(got.task, /https:\/\/mubinflow\.ae/);
  assert.match(got.task, /something really advanced/);
  assert.doesNotMatch(got.task + got.system,
    /SKILL\.md|LEDGER|pack|rule|must not|never|4q[a-z]/i);
  assert.throws(() => freshTask({ ...base, siteText: 'x'.repeat(30000) }),
    /cap/);
});

test('4qn: the judge input is blind', async () => {
  let task;
  await barJudge({ ...base, sets }, { ensure: ens, ask: async (q) => {
    task = q.task;
    return ranker('ALPHA', 'ALPHA-1')(q);
  } });
  assert.doesNotMatch(task, /\b(ours|fresh|leaders?)\b/i);
  assert.doesNotMatch(task, /INT-bar|C-\d{4}/);
  assert.match(task, /## Set A/);
});

test('4qn: marks of the maker are stripped from the concepts', () => {
  const s = { ours: ['Ours: headline (C-0001-J002) by fresh job'],
    fresh: ['plain INT-bar text'] };
  const { blind } = blindSets(s, 1, ['secret-id']);
  const all = blind.map((b) => b.concepts.join()).join();
  assert.doesNotMatch(all, /ours|fresh|C-0001|INT-bar/i);
});

test('4qn: the seeded shuffle maps back', () => {
  const a = blindSets(sets, 3);
  const b = blindSets(sets, 3);
  assert.deepEqual(a, b);
  for (const s of a.blind) {
    const kind = a.key[s.label];
    assert.deepEqual(s.concepts, sets[kind]);
  }
  const seen = new Set();
  for (let i = 0; i < 30; i++) seen.add(Object.values(
    blindSets(sets, i).key).join());
  assert.ok(seen.size > 1);
  assert.equal(judgeTask({ blind: a.blind, vision: 'v' })
    .includes('ours'), false);
});

test('4qn: oursWins when we rank first and our best beats fresh',
  async () => {
    const v = await barJudge({ ...base, sets }, { ensure: ens,
      ask: ranker('ALPHA', 'ALPHA-1') });
    assert.equal(v.oursWins, true);
    assert.equal(v.setOrder[0], 'ours');
  });

test('4qn: oursWins is false when fresh ranks first', async () => {
  const v = await barJudge({ ...base, sets }, { ensure: ens,
    ask: ranker('BRAVO', 'BRAVO-1') });
  assert.equal(v.oursWins, false);
  assert.equal(v.setOrder[0], 'fresh');
});

test('4qn: false when our set leads but fresh has the best concept',
  async () => {
    const v = await barJudge({ ...base, sets }, { ensure: ens,
      ask: ranker('ALPHA', 'BRAVO-2') });
    assert.equal(v.oursWins, false);
  });

test('4qn: the owner hold is respected and never bypassed', async () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bar-')),
    'hold.json');
  fs.writeFileSync(f, JSON.stringify({ held: true }));
  const was = process.env.MF_JUDGING_HOLD_FILE;
  process.env.MF_JUDGING_HOLD_FILE = f;
  let called = 0;
  const ask = async () => { called++; return { text: '', model: seat }; };
  try {
    await assert.rejects(barJudge({ ...base, sets }, { ensure: ens, ask }),
      /judging is held by the owner/);
    await assert.rejects(freshConcepts({ ...base, siteText: 's' },
      { ask }), /judging is held by the owner/);
  } finally { process.env.MF_JUDGING_HOLD_FILE = was; }
  assert.equal(called, 0);
});
