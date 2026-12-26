// Talks kept in a step's own record (not in talks.json): a held or silent
// one files one row under its talk id and its job, and the row closes
// when the talk ends (LEDGER 5ef).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import { writerGate } from './lib/arabic-talk.mjs';
import { openRows } from './lib/held-rows.mjs';
import { confirmArabic } from './lib/site-arabic-confirm.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'told-'));
const read = JSON.stringify({ settled: false, words: 'Not meant.',
  open: [{ id: 'h1', why: 'says another thing' }] });
const ruled = JSON.stringify({ stands: true, words: 'Let it stand.' });
const had = JSON.stringify({ confirmed: true, words: 'I have it.' });

/** An order file and its folder; rows may lie in either. */
const orderAt = () => {
  const dir = tmp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"orderId":"o1","jobNumber":"J-7"}\n');
  return { dir, file };
};

const rowsOf = (file) => openRows(file);

/** A clock the test moves on by hours. */
function clock() {
  mock.timers.enable({ apis: ['Date'],
    now: Date.parse('2026-12-26T00:00:00Z') });
  return { hours: (n) => mock.timers.tick(n * 3600_000),
    off: () => mock.timers.reset() };
}

/** The later runs that end a talk once both sides speak again. */
async function ended(run, time) {
  for (let n = 0; n < 4; n += 1) {
    time.hours(48);
    try { return await run(); } catch (e) { if (n === 3) throw e; }
  }
  return undefined;
}

const oneRow = (file, job) => {
  const rows = rowsOf(file);
  assert.equal(rows.length, 1, JSON.stringify(rows));
  assert.equal(rows[0].order, job);
  assert.equal(rows[0].talk, rows[0].matter);
  assert.equal(rows[0].to, 'account-manager');
};

/** The writer's gate; `o.silent` never says it has the ruling. */
function gateOn(o) {
  const say = async (role, move) => {
    if (move === 'have' && o.silent) return '';
    return { read: o.fine ? JSON.stringify({ settled: true,
      words: 'It says what I meant.', open: [] }) : read,
    mend: JSON.stringify({ lines: [{ id: 'h1', ar: 'نص' }] }),
    rule: ruled, have: had }[move];
  };
  const gate = async (lines) => ({ approved: true,
    lines: lines.map((l) => ({ ...l, ar: `${l.ar} .` })) });
  const run = writerGate(gate, () => ({ writer: 'copywriter', dir: o.dir,
    order: o.order, job: o.job, say, piece: 'p' }));
  return () => run([{ id: 'h1', en: 'Offer', ar: 'عرض' }]);
}

for (const where of ['order file', 'job folder']) {
  test(`Arabic gate, ${where}: a silent talk has one row, gone when it `
    + 'ends', async () => {
    const { dir, file } = orderAt();
    const o = { dir, job: 'J-7', silent: true,
      ...(where === 'order file' ? { order: file } : {}) };
    const run = gateOn(o);
    const time = clock();
    for (const h of [0, 1, 5, 6, 6, 6, 6]) {
      time.hours(h);
      await assert.rejects(run(), /not confirmed|held/);
      oneRow(file, 'J-7');
    }
    o.silent = false;
    o.fine = true;
    await ended(run, time);
    assert.deepEqual(rowsOf(file), []);
    time.off();
  });
}

test('site copy: a silent Arabic talk has one row under the job',
  async () => {
    const { dir, file } = orderAt();
    let silent = true;
    const seat = async ({ step }) => {
      if (step.startsWith('arabic-talk-confirm')) {
        return silent ? JSON.stringify({ settled: false, words: 'Not meant.',
          open: [{ id: 'pages.0.text.ar.body', why: 'another thing' }] })
          : JSON.stringify({ settled: true, words: 'Meant.', open: [] });
      }
      if (step.startsWith('arabic-talk-rule')) return ruled;
      if (step.startsWith('arabic-talk-have')) return silent ? '' : had;
      if (step.startsWith('arabic-talk-mend')) {
        return JSON.stringify({ lines: [
          { id: 'pages.0.text.ar.body', ar: 'نص' }] });
      }
      if (step.startsWith('gloss')) {
        return JSON.stringify({ glosses: [{ key: 'home', gloss: 'Offer' }] });
      }
      return '{}';
    };
    const pageGate = async (lines) => ({ approved: true, lines });
    const ctx = { order: {}, seat, pageGate, file, jobNumber: 'J-7',
      cacheDir: path.join(dir, 'cache') };
    const run = () => confirmArabic(ctx, { languages: ['en', 'ar'] },
      { pages: [{ path: '/', heading: 'Home',
        text: { en: { body: 'Offer' }, ar: { body: 'عرض' } } }] });
    const time = clock();
    for (const h of [0, 1, 5, 6, 6, 6, 6]) {
      time.hours(h);
      await assert.rejects(run(), /not confirmed|held|Arabic/);
      oneRow(file, 'J-7');
    }
    silent = false;
    await ended(run, time);
    assert.deepEqual(rowsOf(file), []);
    time.off();
  });
