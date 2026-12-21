// The door A/B tool (LEDGER 4vh): the blind judge task, the verdict
// mapped back to the arms, the anonymised report, and one whole brief
// through the real door and gateway with a stand-in for the Claude
// command (it spends nothing).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fakeSeat } from './lib/door-ab-fake.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { firstArm, judgeTask, readJudge } from './lib/door-ab-run.mjs';
import { reportOf, totalsOf } from './lib/door-ab-report.mjs';
import { parse, prepOrders, run } from './door-ab.mjs';
import { openHoldFile } from './lib/pool-exam-run.mjs';

const BRIEF = { id: 'b01', site: 'A', service: 'seo-geo',
  role: 'seo-specialist', playbook: 'on-page-change-set',
  order: 'door-ab-b01', business: 'a plain test business',
  audience: 'test audience', goal: 'test goal', task: 'test task' };

test('4vh: the judge task is blind: no arm, no door, no maker', () => {
  const t = judgeTask(BRIEF, { A: 'answer from today', B: 'answer lean' });
  assert.match(t, /## Answer 1/);
  assert.match(t, /## Answer 2/);
  assert.doesNotMatch(t, /\barm\b|lean door|today's door|door-ab|INT-/i);
  const first = firstArm(BRIEF.id);
  const at = (s) => t.indexOf(s);
  assert.ok(first === 'A' ? at('answer from today') < at('answer lean')
    : at('answer lean') < at('answer from today'));
});

test('4vh: the order of the arms is fixed by the brief id and varies',
  () => {
    assert.equal(firstArm('b01'), firstArm('b01'));
    const arms = new Set(['b01', 'b02', 'b03', 'b04', 'b05', 'b06', 'b07',
      'b08', 'b09', 'b10'].map(firstArm));
    assert.equal(arms.size, 2, 'both arms come first in some briefs');
  });

test('4vh: the verdict maps answer 1 and 2 back to the arms', () => {
  for (const id of ['b01', 'b02', 'b03', 'b04']) {
    const j = JSON.stringify({ stronger: 1, why: ['a', 'b', 'c', 'd'],
      faults: { 1: ['x'], 2: [] } });
    const v = readJudge(j, id);
    assert.equal(v.winner, firstArm(id));
    assert.deepEqual(v.faults[firstArm(id)], ['x']);
    assert.equal(v.why.length, 3);
  }
  assert.throws(() => readJudge('no json', 'b01'), /no JSON/);
  assert.throws(() => readJudge('{"stronger":3}', 'b01'), /no stronger/);
});

const arm = (cost) => ({ faults: [], costUsd: cost, seconds: 10,
  meter: { input: 10, output: 5, cacheRead: 100, cacheWrite: 50 } });
const row = (id, winner) => ({ id, site: 'B', service: 'website',
  role: 'copywriter', A: arm(0.5), B: arm(0.25), verdict: { winner,
    faults: { A: ['f'], B: [] } }, judge: { costUsd: 1 },
  prefixChars: { A: 4000, B: 2000 } });

test('4vh: the report gives per brief and totals, anonymised', () => {
  const rs = [row('b02', 'B'), row('b01', 'A')];
  const t = totalsOf(rs);
  assert.equal(t.bWins, 1);
  assert.equal(t.bRate, 0.5);
  assert.equal(t.A.judge, 2);
  const text = reportOf(rs);
  assert.ok(text.indexOf('b01 site') < text.indexOf('b02 site'));
  assert.match(text, /winner A/);
  assert.match(text, /cache read 100 write 50/);
  assert.match(text, /B wins 1 \(50\.00 %\)/);
  assert.doesNotMatch(text, /business|audience|goal|http|\.ae/);
});

test('4vh: the options are read, an unknown flag refused', () => {
  assert.deepEqual(parse(['run', '--dry-run', '--only', 'b03']),
    { _: ['run'], dry: true, only: 'b03' });
  assert.throws(() => parse(['--live']), /unknown/);
});

test('4vh: one brief runs through the door with both arms and the '
  + 'judge, and the faults are counted', { timeout: 280000 }, async () => {
  const priv = fs.mkdtempSync(path.join(os.tmpdir(), 'dab-run-'));
  fs.writeFileSync(path.join(priv, 'briefs.json'), JSON.stringify([BRIEF]));
  const was = process.env.MF_JUDGING_HOLD_FILE;
  process.env.MF_JUDGING_HOLD_FILE = openHoldFile();
  useSpawn(fakeSeat());
  try {
    const { done } = await run({ priv, budget: 5 });
    assert.equal(done.length, 1);
    const r = done[0];
    assert.equal(r.A.model, 'claude-sonnet-5-6');
    assert.equal(r.B.model, r.A.model, 'the same maker model');
    assert.equal(r.judgeModel, 'claude-opus-5-6');
    assert.ok(r.prefixChars.B < r.prefixChars.A, 'the lean door is leaner');
    assert.ok(['A', 'B'].includes(r.verdict.winner));
    const usage = fs.readFileSync(path.join(priv, 'jobs', 'internal',
      'INT-door-ab', 'b01', 'usage.jsonl'), 'utf8').split('\n')
      .filter(Boolean).map(JSON.parse).filter((l) => l.outcome === 'ok');
    assert.deepEqual(usage.map((l) => l.step).sort(),
      ['A-b01', 'B-b01', 'judge-b01']);
    assert.ok(usage.every((l) => l.job === 'INT-door-ab'));
    assert.ok(fs.existsSync(path.join(priv, 'answers', 'b01-B.txt')));
  } finally {
    useSpawn(null);
    if (was === undefined) delete process.env.MF_JUDGING_HOLD_FILE;
    else process.env.MF_JUDGING_HOLD_FILE = was;
  }
});

test('4vh: the judge does not run outside the scope with the real hold',
  { timeout: 280000 }, async () => {
    const priv = fs.mkdtempSync(path.join(os.tmpdir(), 'dab-run-'));
    prepOrders([BRIEF], path.join(priv, 'jobs'));
    delete process.env.MF_JUDGING_HOLD_FILE;
    const { runBrief } = await import('./door-ab.mjs');
    useSpawn(fakeSeat());
    try {
      await assert.rejects(runBrief(BRIEF, { priv, spend() {} }),
        /judging is held by the owner/);
    } finally { useSpawn(null); }
  });
