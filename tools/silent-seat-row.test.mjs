// One rule for a talk's row after a "stands" one seat left unanswered: it
// stays while the finding is refused or unanswered, and goes once lifted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { releaseRow } from './lib/talk-release.mjs';

const at = '2026-12-01T06:00:00.000Z';
const turn = (by, kind, text) => ({ by, kind, text, at });
const talk = { id: 'copy-review:1', client: 'c', channel: 'copy-review',
  asker: 'arabic-editor', to: 'copywriter', state: 'confirmed',
  ruler: 'creative-director', stands: true, question: 'It says less.',
  answer: 'Keep it.', turns: [
    turn('arabic-editor', 'question', 'It says less.'),
    turn('creative-director', 'ruling', 'Keep it.')] };
const row = { kind: 'held', matter: talk.id, talk: talk.id, at,
  seat: 'copywriter', order: 'J1', why: 'the copy is held: waiting',
  clock: true };

/** What the silent seat then said, as the talk files it. */
const ANSWERS = {
  silent: { lifted: false, liftWaits: true },
  hard: { lifted: false, notLifted: 'a finding is claim' },
  taste: { lifted: true },
};

/** Where a talk lies: on the order, in a list beside it, on a shelf. */
const SHELVES = {
  order: (dir, t) => ({ talks: [t] }),
  list: (dir, t) => {
    fs.writeFileSync(path.join(dir, 'x.talks.json'), JSON.stringify([t]));
    return {};
  },
  shelf: (dir, t) => {
    fs.mkdirSync(path.join(dir, 'verdicts'));
    fs.writeFileSync(path.join(dir, 'verdicts', 'talk-copy-review_1.json'),
      JSON.stringify(t));
    return {};
  },
};

/** The rows left after ten days of the clock. */
async function rowsAfter(t, shelf, answer) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'silent-row-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'order.json');
  const on = SHELVES[shelf](dir, { ...talk, ...ANSWERS[answer] });
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1', ...on,
    approvals: [row] }));
  for (let day = 1; day <= 10; day++) {
    await releaseRow(file, 'J1', { matter: talk.id, words: '', by: 'clock',
      clock: true });
  }
  return JSON.parse(fs.readFileSync(file, 'utf8')).approvals;
}

for (const shelf of Object.keys(SHELVES)) {
  test(`on the ${shelf}: silent keeps one row`, async (t) => {
    assert.equal((await rowsAfter(t, shelf, 'silent')).length, 1);
  });
  test(`on the ${shelf}: a hard no rewrites the one row`, async (t) => {
    const rows = await rowsAfter(t, shelf, 'hard');
    assert.equal(rows.length, 1);
    assert.match(rows[0].why, /^the copy is held: .*a finding is claim/);
    assert.equal(rows[0].clock, undefined);
  });
  test(`on the ${shelf}: taste takes the row away`, async (t) => {
    assert.deepEqual(await rowsAfter(t, shelf, 'taste'), []);
  });
}
