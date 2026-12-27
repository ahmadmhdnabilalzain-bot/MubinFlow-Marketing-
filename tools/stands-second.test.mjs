// Second-read (the signer's fresh read after the last return): the
// manager's "stands" with one of the two seats silent, on the order file.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { closeReads, openRead, readHeard } from './lib/second-read.mjs';
import { freshReadSeats } from './lib/second-read-wiring.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const JOB = 'J1';
const ART = 'sop';
const SILENCES = ['none', 'hung', 'empty'];

// marked as the real seats' door marks silence: no answer, no failed try
function silent(mode) {
  const why = { none: 'no such seat is available',
    hung: 'the run timed out', empty: 'the seat gave no answer' };
  throw Object.assign(new Error(why[mode]), { noAnswer: true });
}

function world(mode) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'st-read-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: JOB }));
  const was = { second: 0, ruled: false, remade: false };
  const reply = (task) => {
    const mark = lifting(task, 'mood');
    if (mark) {
      if (task.startsWith('Below is a review you wrote')) return mark;
      was.second += 1;
      return silent(mode);
    }
    if (task.includes('Give your ruling')) {
      was.ruled = true;
      return ruled('Keep the return.');
    }
    if (task.includes('Confirm you have it')) return had('I have it.');
    if (task.includes('Review ') && task.includes('decide')) {
      return was.remade ? '{"verdict":"approve","reasons":["short now"]}'
        : '{"verdict":"return","reasons":["line 1 is long"]}';
    }
    return '{"words":"It is done."}';
  };
  const seats = freshReadSeats(async (c) => (
    { text: reply(c.task), model: c.model, costUsd: 0 }));
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  // one run of the step over the order as filed
  const onOrder = async (step) => {
    const order = read();
    const save = () => fs.writeFileSync(file, JSON.stringify(order));
    await step(order, (i) => seats.talkAsk(i, 'THE PIECE'), save);
    save();
  };
  const run = () => onOrder(async (order, ask, save) => {
    if (!order.talks?.length) {
      await openRead(order, ART, 'creative-director', 'copywriter',
        'another road', save);
    }
    for (let n = 0; n < 5; n += 1) await closeReads(order, ART, ask, save);
  });
  // the maker's new piece handed in, as the make loop hears it
  const handIn = () => {
    was.remade = true;
    return onOrder((order, ask, save) => readHeard(order, ART,
      'creative-director', undefined, ask, save));
  };
  const rows = () => (read().approvals ?? []).filter((r) => r.kind === 'held');
  return { file, run, handIn, rows, asked: () => was.second,
    ruled: () => was.ruled, talk: () => read().talks[0] };
}

for (const mode of SILENCES) {
  test(`${mode}: one open row, and the clock asks the silent seat again`,
    async () => {
      const road = world(mode);
      await road.run();
      assert.ok(road.ruled(), 'no ruling was made');
      assert.ok(road.asked() > 0, 'no "stands" reached the two seats');
      const rows = road.rows();
      assert.equal(rows.length, 1, JSON.stringify([road.talk(), rows]));
      assert.equal(rows[0].clock, true, 'the row has no clock');
    });

  test(`${mode}: an hour on, the clock asks the silent seat again`,
    async (t) => {
      t.mock.timers.enable({ apis: ['Date'],
        now: Date.parse('2026-12-01T06:00:00Z') });
      const road = world(mode);
      await road.run();
      const before = road.asked();
      t.mock.timers.setTime(Date.parse('2026-12-01T07:01:00Z'));
      for (const r of road.rows()) {
        await releaseRow(road.file, JOB, { matter: r.matter, clock: true });
      }
      await road.run();
      assert.ok(road.asked() > before, `asked ${road.asked()} times`);
    });

  test(`${mode}: a day-3 answer, then a new piece, ends the talk`,
    async (t) => {
      t.mock.timers.enable({ apis: ['Date'],
        now: Date.parse('2026-12-01T06:00:00Z') });
      const road = world(mode);
      await road.run();
      const [row] = road.rows();
      assert.ok(row, 'no row to answer');
      t.mock.timers.setTime(Date.parse('2026-12-04T06:00:00Z'));
      await releaseRow(road.file, JOB, { matter: row.matter,
        words: 'Keep the refusal; change the line.', by: 'account-manager' });
      await road.handIn();
      assert.equal(road.rows().length, 0, JSON.stringify(road.rows()));
      assert.equal(road.talk().state, 'confirmed');
    });
}
