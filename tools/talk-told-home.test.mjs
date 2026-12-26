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
import { entries } from './lib/interaction-index.mjs';
import { deps, scratch } from './lib/interaction-testkit.mjs';
import { interactionStep } from './lib/website-interaction.mjs';
import { copyTalk } from './lib/copy-review-talk.mjs';
import { barTalk } from './lib/film-bar-talk.mjs';
import { rowsAt } from './lib/held-roads-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { reviewTalk } from './lib/picture-talk.mjs';
import { pageTalk } from './lib/read-back-talk.mjs';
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

const silentRuling = JSON.stringify({ stands: false, words: 'Not that.' });

test('film bar: a silent talk tells the Account Manager once', async () => {
  const { dir } = orderAt();
  const record = { film: 'abc', recut: {}, talks: [], aspects: {} };
  const d = { barSay: async (who, move) => (move === 'rule' ? silentRuling
    : move === 'confirm' ? '' : '') };
  const run = () => barTalk({ record, dir, id: 'f1', job: 'J-7', shots: [],
    out: path.join(dir, 'f.mp4'), bar: { aspects: [{ id: 'sfx' }] },
    fault: () => 'thin', d, held: (w) => new Error(w), changed: false,
    save: async () => {} });
  for (let n = 0; n < 2; n += 1) {
    assert.ok((await run()).hold);
  }
  const all = [...rowsAt(path.join(dir, 'people', 'held.json')),
    ...rowsAt(path.join(dir, 'held.json')),
    ...rowsAt(path.join(dir, 'order.json'))];
  assert.equal(all.length, 1, JSON.stringify(all));
  assert.equal(all[0].order, 'J-7');
  assert.equal(all[0].matter, 'film-bar/f1');
});

test('copy review: a silent talk has one row under the job', async () => {
  const { dir, file } = orderAt();
  const record = { talks: [], open: { home: { points: 1,
    faults: ['thin'] } }, refused: {}, rounds: { home: 3 } };
  const io = { home: { rows: file, job: 'J-7' },
    confirm: async () => '', rule: async () => silentRuling,
    have: async () => '', rewrite: async () => ({ name: 'home' }) };
  const run = () => copyTalk(record, [{ name: 'home' }], io);
  for (let n = 0; n < 2; n += 1) await run().catch(() => {});
  oneRow(file, 'J-7');
  assert.ok(dir);
});

test('interaction step: a silent manager, one row under the job',
  async (t) => {
    const { ctx } = scratch(t);
    const d = deps(entries(), { review: () => ({ score: 70,
      adjustments: [{ what: 'x', where: 'y', rule: 'z' }] }),
    rule: () => ({}) });
    for (let n = 0; n < 2; n += 1) {
      assert.equal((await interactionStep(ctx, d)).ok, false);
    }
    oneRow(ctx.file, 'INT-ix');
  });

test('picture: a silent ruling files under the step\'s job, not the folder',
  async () => {
    const dir = tmp();
    const file = path.join(dir, 'order.json');
    fs.writeFileSync(file, '{"orderId":"o9","records":[]}\n');
    const ask = async (q) => ({ text: q.task?.includes('Rule on')
      || q.system?.includes('Rule on') ? JSON.stringify({ stands: false,
        words: 'Not that.' }) : '' });
    const ctx = { file, step: 'website-visuals', jobNumber: 'J-7',
      deps: { ask, jobsRoot: dir }, made: { role: 'graphic-designer' } };
    for (const version of [1, 2, 3, 4]) {
      await reviewTalk(ctx, { version, ok: false, points: ['soft'] })
        .catch(() => {});
    }
    oneRow(file, 'J-7');
  });

test('read-back with no job number: one row, "job unknown"', async () => {
  const order = {};
  const ask = async (q) => {
    if (q.seat === 'quality-reviewer') {
      return { text: JSON.stringify({ summary: 'page', facts: { n: 1 } }) };
    }
    const said = q.system + q.task;
    if (said.includes('"stands"')) {
      return { text: JSON.stringify({ stands: false, words: 'Not that.' }) };
    }
    return { text: said.includes('"confirmed"') ? ''
      : '{"settled":false,"words":"Not it."}' };
  };
  const io = { seat: 'quality-reviewer', system: '', task: 'brief',
    rows: { on: order }, actions: ['client-message'], faults: () => [],
    key: 'k' };
  await pageTalk(io, { ask }, {}).catch(() => {});
  assert.equal(order.approvals?.length, 1, JSON.stringify(order));
  assert.equal(order.approvals[0].order, 'job unknown');
});
