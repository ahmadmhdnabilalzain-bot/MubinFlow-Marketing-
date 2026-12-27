// A ruling lets the piece stand and one side never says it has it: no win
// goes on, the Account Manager has a held row, and no row is moved.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { lifting } from './lib/had-testkit.mjs';
import { pairTalk, stopIfRuled } from './lib/pair-talk.mjs';
import { rowAfter, verdictProblems } from './lib/interface-beat.mjs';
import { held2 } from './lib/logo-rows.mjs';
import { openRows } from './lib/held-rows.mjs';
import { reopenHeld } from './talk-reopen.mjs';

async function ruled(t, quiet) {
  let silent = quiet;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unhad-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'row.json');
  const jobs = process.env.MF_JOBS_ROOT;
  process.env.MF_JOBS_ROOT = dir;
  t.after(() => (jobs === undefined ? delete process.env.MF_JOBS_ROOT
    : (process.env.MF_JOBS_ROOT = jobs)));
  fs.writeFileSync(file, '{}');
  const say = async (agent, c) => {
    // the two seats of a "stands": both call each sentence taste
    const marks = lifting(c.task);
    if (marks) return marks;
    if (c.task.startsWith('Rule on')) {
      return '{"stands": true, "words": "It goes on as it stands."}';
    }
    if (c.task.includes('"settled"')) {
      return '{"settled": false, "words": "Still thin."}';
    }
    if (c.task.includes('confirm')) {
      return agent === silent ? ''
        : '{"confirmed": true, "words": "understood"}';
    }
    return 'noted';
  };
  const run = async (round, outcome) => stopIfRuled(await pairTalk(file,
    { round, version: 'one', outcome,
      reasons: { verdict: [outcome === 'win' ? 'ours' : 'weak type'] } },
    { maker: 'logo-designer', say, job: 'INT-logo-beat' }));
  let talk;
  for (let n = 1; n <= 8 && talk?.ruler === undefined; n += 1) {
    talk = await run(n, 'lose');
  }
  process.exitCode = 0;
  talk = await run(9, 'win');
  const code = process.exitCode;
  process.exitCode = 0;
  const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
  const order = path.join(dir, 'internal', 'INT-logo-beat', 'order.json');
  // read back by the reader every road's rows are read by
  const heldNow = () => openRows(order, 'INT-logo-beat');
  // a person releases it, and the silent side answers
  const later = async () => {
    silent = 'nobody';
    reopenHeld(file, 'Say you have it.', talk.id, 'account-manager');
    const next = await run(10, 'win');
    process.exitCode = 0;
    return next;
  };
  return { talk, code, rec, dir, later, heldNow, rows: heldNow() };
}

const WIN = { outcome: 'win', at: '2026-12-26T00:00:00Z' };

for (const silent of ['creative-director', 'logo-designer']) {
  test(`${silent} withholds: no win, one held row`, async (t) => {
    const s = await ruled(t, silent);
    assert.notEqual(s.talk.state, 'confirmed');
    assert.equal(s.code, 1);
    assert.equal(s.rows.length, 1);
    assert.deepEqual([s.rows[0].kind, s.rows[0].to, s.rows[0].matter,
      s.rows[0].order],
    ['held', 'account-manager', s.talk.id, 'INT-logo-beat']);
    // the row tools read the talk, not the outcome alone
    assert.equal(held2({ ...s.rec, rounds: [WIN, WIN] }), false);
    assert.equal(held2({ rounds: [WIN, WIN] }), true);
    const v = { ...s.rec, outcome: 'ours', date: WIN.at, rounds: [
      { outcome: 'ours', ours: 8, rival: 7, oursLacks: [], reason: 'r' },
      { outcome: 'ours', ours: 8, rival: 7, oursLacks: [], reason: 'r' }] };
    const pair = { id: 'p', files: ['a.mjs'] };
    assert.ok(rowAfter({ id: 'x', gap: {} }, pair, v).gap);
    fs.writeFileSync(path.join(s.dir, 'v.json'), JSON.stringify(v));
    assert.ok(verdictProblems(s.dir, 'v.json')
      .some((p) => /not settled/.test(p)));
  });
}

test('a pair beat that names no job fails aloud once held', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nojob-'));
  t.after(() => {
    process.exitCode = 0;
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const file = path.join(dir, 'row.json');
  fs.writeFileSync(file, '{}');
  const say = async (_agent, c) => (c.task.startsWith('Rule on') ? ''
    : c.task.includes('"settled"')
      ? '{"settled": false, "words": "Still thin."}' : 'noted');
  await assert.rejects(async () => {
    for (let round = 1; round <= 10; round += 1) {
      await pairTalk(file, { round, version: 'one', outcome: 'lose',
        reasons: { verdict: [`weak ${round}`] } },
      { maker: 'logo-designer', say });
    }
  }, /tells nobody/);
});

test('the row goes once both sides have confirmed', async (t) => {
  const s = await ruled(t, 'logo-designer');
  assert.equal(s.rows.length, 1);
  const talk = await s.later();
  assert.equal(talk.state, 'confirmed');
  assert.deepEqual(s.heldNow(), []);
});

test('both confirm: the win goes on', async (t) => {
  const s = await ruled(t, 'nobody');
  assert.equal(s.talk.state, 'confirmed');
  assert.equal(s.code, 0);
  assert.equal(s.rows.length, 0);
});

// the manager above both gives no ruling: the Account Manager still hears
async function noRuling(t, fail) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unruled-'));
  const jobs = process.env.MF_JOBS_ROOT;
  process.env.MF_JOBS_ROOT = dir;
  t.after(() => {
    fs.rmSync(dir, { recursive: true, force: true });
    if (jobs === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = jobs;
  });
  const file = path.join(dir, 'row.json');
  fs.writeFileSync(file, '{}');
  const say = async (_agent, c) => {
    if (c.task.startsWith('Rule on')) return fail();
    return c.task.includes('"settled"')
      ? '{"settled": false, "words": "Still thin."}' : 'noted';
  };
  const codes = [];
  for (let n = 1; n <= 10; n += 1) {
    process.exitCode = 0;
    // the last round is a win: it must not go on either
    const outcome = n === 10 ? 'win' : 'lose';
    try {
      stopIfRuled(await pairTalk(file, { round: n, version: 'one',
        outcome, reasons: { verdict: [outcome] } },
      { maker: 'logo-designer', say, job: 'INT-logo-beat' }));
      codes.push(process.exitCode);
    } catch { codes.push(1); }
  }
  process.exitCode = 0;
  const order = path.join(dir, 'internal', 'INT-logo-beat', 'order.json');
  return { codes, rows: openRows(order, 'INT-logo-beat'),
    talks: JSON.parse(fs.readFileSync(file, 'utf8')).talks };
}

for (const [name, fail] of [['is silent', async () => ''],
  ['throws', async () => { throw new Error('the call failed'); }]]) {
  test(`a manager above who ${name}: one held row, no win`, async (t) => {
    const s = await noRuling(t, fail);
    assert.equal(s.rows.length, 1);
    assert.equal(s.rows[0].to, 'account-manager');
    assert.equal(s.codes.at(-1), 1);
  });
}
