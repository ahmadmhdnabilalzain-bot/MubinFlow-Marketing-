// A floor piece ruled against, its maker saying "I take it" and handing
// nothing in: the talk has its one row at once, with no clock's visit (a
// floor job may have no order), and the step stays refused.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { floorShownProblems } from './lib/floor-gate.mjs';
import { holdRuled } from './lib/floor-hold.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { pointedText } from './lib/points-testkit.mjs';
import { passes } from './lib/talk-state.mjs';

const { marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/talk-verdict.ts');

async function taken() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'taken-'));
  const dir = path.join(root, 'internal', 'INT-x');
  fs.mkdirSync(path.join(dir, 'verdicts'), { recursive: true });
  const out = path.join(dir, 'verdicts', 'verdict.json');
  fs.writeFileSync(out, JSON.stringify({ talk: { id: 'f1' },
    jobNumber: 'INT-x' }));
  const ask = async (role, task) => {
    if (task.includes('"takes"')) return '{"takes":true,"words":"I take it."}';
    return pointedText(task.includes('"confirmed"') ? had('I have it.')
      : ruled('Cut the second panel.', false));
  };
  const seats = judgeSeats({ job: 'INT-x', ask });
  const about = { out, root, job: 'INT-x', kind: 'page', subject: 'home' };
  const judge = async (n, more) => {
    const talk = await marketingTalkJudged(talkShelf(path.dirname(out)), {
      id: 'f1', client: 'c', channel: 'floor-judge',
      opener: 'creative-director', answerer: 'web-developer',
      at: new Date(Date.now() + n).toISOString(), open: 'Still crowded.',
      words: 'Still crowded.', ...more }, seats);
    holdRuled(about, talk);
    return talk;
  };
  let talk;
  for (let n = 1; n <= 4 && talk?.state !== 'confirmed'; n += 1) {
    talk = await judge(n, n > 1 ? { mended: 'I moved it.' } : {});
  }
  const file = path.join(dir, 'people', 'held.json');
  const rows = () => (fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : []);
  return { dir, root, talk, rows, judge };
}

test('taken and nothing handed in: one row at once, the step refused',
  async () => {
    const w = await taken();
    assert.equal(w.talk.stands, false);
    assert.equal(w.talk.acted, undefined);
    assert.deepEqual(w.rows().map((r) => r.matter), ['f1']);
    assert.match(w.rows()[0].why, /Cut the second panel\./);
    assert.equal(passes({ outcome: 'pass', talk: w.talk }), false);
    assert.equal(floorShownProblems({ floor: [] }, 'page', ['home'],
      'shown').length, 1);
    // a clock that does visit adds no second row
    const order = path.join(w.dir, 'order.json');
    fs.writeFileSync(order, '{"jobNumber":"INT-x"}');
    process.env.MF_JOBS_ROOT = w.root;
    const real = Date.now;
    Date.now = () => real() + 8 * 864e5;
    try { sweepHeld(order, 'INT-x'); } finally { Date.now = real; }
    delete process.env.MF_JOBS_ROOT;
    const approvals = JSON.parse(fs.readFileSync(order, 'utf8')).approvals;
    assert.equal(w.rows().length + (approvals ?? []).length, 1);
    fs.rmSync(w.root, { recursive: true, force: true });
  });

test('the reworked piece the judge passes takes the row away', async () => {
  const w = await taken();
  const talk = await w.judge(9, { open: null, words: 'Clear now.',
    event: 'A new piece was handed in.' });
  assert.ok(talk.acted);
  assert.deepEqual(w.rows(), []);
  fs.rmSync(w.root, { recursive: true, force: true });
});
