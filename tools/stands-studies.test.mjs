// Studies-choice (website-build-maker's opening receipt): the manager's
// "stands" with one of the two seats silent, as the job runner drives it.
// A held step runs again only when its row is answered, or on the clock
// where the row carries it.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { openingReceipt } from './lib/opening-receipt.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { judgeSeats } from './lib/talk-shelf.mjs';

const JOB = 'INT-p';
const SILENCES = ['none', 'hung', 'empty'];

// marked as the real seats' door marks silence: no answer, no failed try
function silent(mode) {
  const why = { none: 'no such seat is available',
    hung: 'the run timed out', empty: 'the seat gave no answer' };
  throw Object.assign(new Error(why[mode]), { noAnswer: true });
}

function world(mode) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'st-'));
  process.env.MF_JOBS_ROOT = root;
  const dir = path.join(root, JOB);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: JOB }));
  const was = { second: 0, reworked: false };
  const ask = async ({ task }) => {
    const mark = lifting(task, 'mood');
    if (mark) {
      // the reviewer's own list is in; the second seat is the silent one
      if (task.startsWith('Below is a review you wrote')) {
        return { text: mark, costUsd: 0 };
      }
      was.second += 1;
      return { text: silent(mode), costUsd: 0 };
    }
    let text = had('I have the ruling.');
    if (task.includes('did not agree')) text = ruled('Keep it as it is.');
    else if (task.includes('Your record:')) {
      was.reworked = true;
      text = 'the concept and moments, the first moment first';
    } else if (task.includes('Do what the manager ruled')) {
      text = '{"confirmed":true,"words":"Moved as ruled."}';
    } else if (task.includes('You are about to build')
      || task.includes('Confirm or not')) {
      // the builder takes only a record with the change made
      text = JSON.stringify({ settled: was.reworked,
        words: was.reworked ? 'I can build it.' : 'Which moment first?' });
    } else if (task.includes('cannot yet build')) text = 'The first one.';
    return { text, costUsd: 0 };
  };
  const step = () => openingReceipt({ jobNumber: JOB, order: {}, file },
    { ask, jobsRoot: root }, { actions: ['website-studies'],
      material: 'the concept and moments' });
  return { file, step, seats: judgeSeats({ job: JOB, ask }),
    rows: () => openRows(file, JOB), asked: () => was.second };
}

for (const mode of SILENCES) {
  test(`${mode}: one open row, and the clock asks the silent seat again`,
    async () => {
      const road = world(mode);
      await road.step();
      assert.ok(road.asked() > 0, 'no "stands" reached the two seats');
      const rows = road.rows();
      assert.equal(rows.length, 1);
      assert.equal(rows[0].clock, true, 'no clock will ask that seat again');
    });

  test(`${mode}: a person answers on day 3, the step goes on once`,
    async (t) => {
      t.mock.timers.enable({ apis: ['Date'],
        now: Date.parse('2026-12-01T06:00:00Z') });
      const road = world(mode);
      await road.step();
      const [row] = road.rows();
      t.mock.timers.setTime(Date.parse('2026-12-04T06:00:00Z'));
      await releaseRow(road.file, JOB, { matter: row.matter,
        words: 'Make the change.', by: 'account-manager' }, road.seats);
      const out = await road.step();
      assert.equal(out.refusal, undefined, out.refusal?.message);
      assert.equal(road.rows().length, 0);
    });
}
