// A floor "stands" with one of the two seats silent: the clock asks again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { holdRuled } from './lib/floor-hold.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { openRows } from './lib/held-rows.mjs';
import { talkShelf } from './lib/talk-shelf.mjs';

const at = '2026-12-01T06:00:00.000Z';
const turn = (by, kind, text) => ({ by, kind, text, at });
const talk = { id: 'f1', client: 'c', channel: 'floor-judge',
  asker: 'creative-director', to: 'web-developer', state: 'confirmed',
  ruler: 'managing-director', stands: true, question: 'Still crowded.',
  answer: 'Keep it.', turns: [turn('creative-director', 'question',
    'Still crowded.'), turn('managing-director', 'ruling', 'Keep it.')] };

/** A floor "stands" one seat leaves unanswered for two days, then `answer`;
 * ten days of the clock. */
async function tenDays(t, answer, { name = 'v.json', kept = {} } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'silent-'));
  const was = process.env.MF_JOBS_ROOT;
  process.env.MF_JOBS_ROOT = root;
  t.after(() => {
    if (was === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = was;
    fs.rmSync(root, { recursive: true, force: true });
  });
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(at) });
  const order = path.join(root, 'INT-x', 'order.json');
  const dir = path.join(root, 'INT-x', 'verdicts');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(order, '{"jobNumber":"INT-x"}');
  const out = path.join(dir, name);
  fs.writeFileSync(out, JSON.stringify({ jobNumber: 'INT-x',
    orderFile: order, talk: { ...talk, ...kept } }));
  talkShelf(dir).put(structuredClone(talk));
  let asked = 0;
  const seats = { lift: async () => {
    asked += 1;
    return asked > 2 && answer ? answer : { waiting: true };
  } };
  const a = { out, job: 'INT-x', kind: 'page', subject: 'home' };
  await holdRuled(a, structuredClone(talk), seats);
  const rows = () => openRows(order, 'INT-x')
    .filter((r) => r.kind === 'held');
  for (let day = 1; day <= 10; day++) {
    t.mock.timers.tick(86_400_000);
    for (const r of rows()) {
      await releaseRow(order, 'INT-x', { matter: r.matter, words: '',
        by: 'clock', clock: true }, seats);
    }
  }
  return { asked, rows: rows(), talk: talkShelf(dir).get('f1'), order, dir,
    seats };
}

test('a seat silent for ten days: one row, asked each day, held',
  async (t) => {
    const got = await tenDays(t);
    assert.deepEqual([got.rows.length, got.talk.lifted, got.asked],
      [1, false, 11]);
  });

test('a silent seat, then a hard no: the one row says the refusal',
  async (t) => {
    const got = await tenDays(t, { lifted: false, why: 'a finding is claim' });
    assert.equal(got.rows.length, 1);
    assert.match(got.rows[0].why, /is held: .*a finding is claim/);
    assert.equal(got.talk.lifted, false);
  });

test('a silent seat, then taste: the row goes', async (t) => {
  const got = await tenDays(t, { lifted: true, by: ['managing-director',
    'creative-director'], what: ['composition'] });
  assert.deepEqual([got.rows, got.talk.lifted], [[], true]);
});

test('a person releases the refused talk: the row goes', async (t) => {
  const got = await tenDays(t, { lifted: false, why: 'a finding is claim' });
  await releaseRow(got.order, 'INT-x', { matter: got.rows[0].matter,
    words: 'A new piece follows.', by: 'account-manager' }, got.seats);
  assert.equal(talkShelf(got.dir).get('f1').back, true);
  assert.deepEqual(openRows(got.order, 'INT-x'), []);
});

// the judging keeps the talk in its verdict file as it then stood, and that
// file may be read before the shelf or after it
for (const name of ['a-home.json', 'z-home.json']) {
  const kept = { lifted: false, liftWaits: true };
  test(`${name}: silent then taste, no row is left`, async (t) => {
    const got = await tenDays(t, { lifted: true, by: ['managing-director',
      'creative-director'], what: ['composition'] }, { name, kept });
    assert.deepEqual(got.rows, []);
  });
  test(`${name}: silent then a hard no, the row says it`, async (t) => {
    const got = await tenDays(t, { lifted: false, why: 'a finding is claim' },
      { name, kept });
    assert.equal(got.rows.length, 1);
    assert.match(got.rows[0].why, /a finding is claim/);
    assert.doesNotMatch(got.rows[0].why, /opened no talk/);
  });
}
