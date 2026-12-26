// A ruling lets the piece stand and one side never says it has it: no win
// goes on, the Account Manager has a held row, and no row is moved.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pairTalk, stopIfRuled } from './lib/pair-talk.mjs';
import { rowAfter, verdictProblems } from './lib/interface-beat.mjs';
import { held2 } from './lib/logo-rows.mjs';

async function ruled(t, silent) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unhad-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'row.json');
  fs.writeFileSync(file, '{}');
  const say = async (agent, c) => {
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
    { maker: 'logo-designer', say }));
  let talk;
  for (let n = 1; n <= 8 && talk?.ruler === undefined; n += 1) {
    talk = await run(n, 'lose');
  }
  process.exitCode = 0;
  talk = await run(9, 'win');
  const code = process.exitCode;
  process.exitCode = 0;
  const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
  const row = path.join(dir, 'held', 'held.json');
  return { talk, code, rec, dir, rows: fs.existsSync(row)
    ? JSON.parse(fs.readFileSync(row, 'utf8')) : [] };
}

const WIN = { outcome: 'win', at: '2026-12-26T00:00:00Z' };

for (const silent of ['creative-director', 'logo-designer']) {
  test(`${silent} withholds: no win, one held row`, async (t) => {
    const s = await ruled(t, silent);
    assert.notEqual(s.talk.state, 'confirmed');
    assert.equal(s.code, 1);
    assert.equal(s.rows.length, 1);
    assert.deepEqual([s.rows[0].kind, s.rows[0].to, s.rows[0].matter],
      ['held', 'account-manager', s.talk.id]);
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
      .some((p) => /not confirmed/.test(p)));
  });
}

test('both confirm: the win goes on', async (t) => {
  const s = await ruled(t, 'nobody');
  assert.equal(s.talk.state, 'confirmed');
  assert.equal(s.code, 0);
  assert.equal(s.rows.length, 0);
});
