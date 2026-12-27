// Lettering-judge (the logo order's pick, on its own held road): the
// manager's "stands" with one of the two seats silent.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import './lib/logo-tsx.mjs';
import { had, lifting } from './lib/had-testkit.mjs';
import { upSeats } from './lib/judge-talk.mjs';
import { options } from './lib/lettering-draw.mjs';
import { letterName } from './lib/lettering-pick.mjs';
import { heldRoad, releaseLogo } from './lib/logo-held.mjs';
import { openRows } from './lib/held-rows.mjs';
import { talksAt } from './lib/talks.mjs';

const JOB = 'J1';
const NAME = 'Zaytoon';
const SILENCES = ['none', 'hung', 'empty'];

function silent(mode) {
  if (mode === 'empty') return '';
  throw new Error(mode === 'none' ? 'no such seat is available'
    : 'the run timed out');
}

// `bare`: a logo folder, which holds no order file
function world(mode, { bare = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'st-logo-'));
  const file = path.join(dir, 'order.json');
  if (!bare) fs.writeFileSync(file, JSON.stringify({ jobNumber: JOB }));
  const folder = path.join(dir, 'order-file');
  fs.mkdirSync(folder);
  const drawings = new Map();
  const offered = options('inter', NAME);
  const was = { second: 0, ruled: false, picks: 0, back: false };
  const up = upSeats(async (who, c) => {
    const mark = lifting(c.task, 'mood');
    if (mark) {
      if (c.task.startsWith('Below is a review you wrote')) return mark;
      was.second += 1;
      return was.back ? mark : silent(mode);
    }
    if (c.task.startsWith('Rule on')) {
      was.ruled = true;
      return '{"stands":true,"words":"Keep the refusal."}';
    }
    return had('I have the ruling.');
  });
  // a new cut only after a person has the finding met
  let changed = false;
  const run = () => heldRoad(dir, JOB, () => {
    const store = talksAt(path.join(folder, 'lettering-talks.json'));
    return letterName({ name: NAME, face: 'inter', job: JOB, dir: folder,
      talks: store.talks, save: store.save, up,
      made: { brief: 'b', get: (k) => drawings.get(k),
        put: (k, v) => drawings.set(k, v) },
      ask: async () => {
        was.picks += 1;
        return JSON.stringify({ choice: changed
          ? offered[0].id.replace(/\d+$/, '6') : offered[0].id,
        why: 'the cut leans like a leaf' });
      },
      judge: async () => (changed ? { ok: true, reasons: ['clear'] }
        : { ok: false, reasons: ['weak'] }) });
  });
  return { dir, file, run, asked: () => was.second, ruled: () => was.ruled,
    picks: () => was.picks, back: () => { was.back = true; },
    change: () => { changed = true; }, rows: () => openRows(file, JOB) };
}

for (const mode of SILENCES) {
  test(`${mode}: one open row, and the clock asks the silent seat again`,
    async () => {
      const road = world(mode);
      const got = await road.run();
      assert.ok(road.ruled(), 'no ruling was made');
      assert.ok(road.asked() > 0, 'no "stands" reached the two seats');
      const rows = road.rows();
      assert.equal(rows.length, 1, JSON.stringify([got.message, rows]));
      assert.equal(rows[0].clock, true, 'no clock will ask that seat again');
    });

  test(`${mode}: one open row in a folder with no order file`, async () => {
    const road = world(mode, { bare: true });
    await road.run();
    assert.equal(road.rows().length, 1, JSON.stringify(road.rows()));
  });

  test(`${mode}: the silent seat answers late, the step goes on once`,
    async (t) => {
      t.mock.timers.enable({ apis: ['Date'],
        now: Date.parse('2026-12-01T06:00:00Z') });
      const road = world(mode);
      await road.run();
      const [picks, asks] = [road.picks(), road.asked()];
      await road.run();
      assert.equal(road.asked(), asks, 'asked again before its time');
      t.mock.timers.setTime(Date.parse('2026-12-02T06:00:00Z'));
      road.back();
      const out = await road.run();
      assert.equal(out.ok, true, out.message ?? String(out.faults));
      assert.equal(road.rows().length, 0, JSON.stringify(road.rows()));
      assert.equal(road.picks(), picks, 'the drawing was bought again');
    });

  test(`${mode}: a person answers on day 3, the step goes on once`,
    async (t) => {
      t.mock.timers.enable({ apis: ['Date'],
        now: Date.parse('2026-12-01T06:00:00Z') });
      const road = world(mode);
      await road.run();
      const [row] = road.rows();
      assert.ok(row, 'no row to answer');
      t.mock.timers.setTime(Date.parse('2026-12-04T06:00:00Z'));
      road.change();
      await releaseLogo(road.dir, JOB, { matter: row.matter,
        words: 'Draw another cut.', by: 'account-manager' });
      const out = await road.run();
      assert.equal(out.ok, true, out.message ?? String(out.faults));
      assert.equal(road.rows().length, 0);
    });
}
