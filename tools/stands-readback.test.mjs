// The read-back over a "stands" one seat was silent on: a person's answer
// opens a new page, written once on their words, and no row is left.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { factsOf, readBack } from './lib/read-back.mjs';
import { pageOf } from './lib/readback-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const WORDS = 'Say the launch date.';

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rb-st-'));
  const intake = path.join(dir, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify({ brief: { Scope: 'A site.' } }));
  const file = path.join(dir, 'order.json');
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const write = (o) => fs.writeFileSync(file, JSON.stringify(o));
  write({ client: 'c', jobNumber: 'INT-rb', readBackRequired: true,
    intake: { kind: 'chat', file: intake } });
  const seats = { back: false, pages: 0, told: [] };
  const facts = factsOf(read());
  const ask = async ({ task = '', system = '', seat }) => {
    const mark = lifting(task, 'mood');
    if (mark) {
      return { text: task.startsWith('Below is a review you wrote')
        || seats.back ? mark : '' };
    }
    if (/did not agree/.test(system)) return { text: ruled(WORDS, true) };
    if (/this ruling/.test(system)) return { text: had('I have it.') };
    if (/Confirm or not/.test(system)) {
      return { text: seats.back ? '{"settled":true,"words":"It is."}'
        : '{"settled":false,"words":"The date is missing."}' };
    }
    if (seat === 'quality-reviewer' && /ruling/.test(system)) {
      return { text: had('I write it as ruled.') };
    }
    if (seats.writer === 'throws') throw new Error('the writer broke');
    if (seats.writer) return { text: '' };
    seats.pages += 1;
    seats.told.push(task);
    const page = pageOf(facts);
    const summary = { ...page, en: `${page.en} Page ${seats.pages}.` };
    return { text: JSON.stringify({ summary, facts }) };
  };
  const run = async () => {
    const now = () => ({ ...read(), approvals: read().approvals });
    try {
      const r = await readBack(read(), { ask, file,
        hold: (readBackTalk) => write({ ...now(), readBackTalk }) });
      if (r.order) write({ ...r.order, approvals: read().approvals });
      return r.readBack?.status ?? String(r.problems);
    } catch (e) {
      if (!e.held) throw e;
      return e.message;
    }
  };
  return { run, seats, file, rows: () => openRows(file, 'INT-rb') };
}

test('a held "stands", a person answers, a new page is written once',
  async () => {
    const w = world();
    let said = await w.run();
    assert.match(said, /not lifted/, said);
    assert.equal(w.rows().length, 1, JSON.stringify(w.rows()));
    w.seats.back = true;
    const [row] = w.rows();
    await releaseRow(w.file, 'INT-rb', { matter: row.matter,
      words: WORDS, by: 'account-manager' });
    const pages = w.seats.pages;
    said = await w.run();
    assert.doesNotMatch(said, /held/i, said);
    assert.equal(w.seats.pages, pages + 1, 'one new page');
    assert.equal(w.rows().length, 0, JSON.stringify(w.rows()));
  });

for (const fails of ['throws', 'says nothing']) {
  test(`a released page whose writer ${fails} never reaches the client`,
    async () => {
      const w = world();
      await w.run();
      w.seats.back = true;
      const [row] = w.rows();
      await releaseRow(w.file, 'INT-rb', { matter: row.matter,
        words: WORDS, by: 'account-manager' });
      w.seats.writer = fails;
      const first = await w.run().catch((e) => e.message);
      w.seats.writer = undefined;
      const again = await w.run().catch((e) => e.message);
      for (const said of [first, again]) {
        assert.notEqual(said, 'awaiting-client');
      }
      assert.equal(w.rows().length, 1, JSON.stringify([again, w.rows()]));
      assert.deepEqual(JSON.parse(fs.readFileSync(w.file, 'utf8'))
        .clientQueue ?? [], []);
    });
}

/** `fn` run by a process that dies at its write number `n`: that write and
 * every later one fail. False where `fn` made fewer writes. */
async function cutAt(n, fn) {
  const real = { writeFileSync: fs.writeFileSync,
    renameSync: fs.renameSync };
  let at = 0;
  for (const [name, call] of Object.entries(real)) {
    fs[name] = (...args) => {
      at += 1;
      if (at >= n) throw new Error('cut');
      return call(...args);
    };
  }
  try { await fn(); } catch { /* the run died */ } finally {
    Object.assign(fs, real);
  }
  return at >= n;
}

test('cut at every write after the release, the old page never leaves',
  async () => {
    let cut = true;
    for (let n = 1; cut && n < 60; n += 1) {
      const w = world();
      await w.run();
      w.seats.back = true;
      const [row] = w.rows();
      await releaseRow(w.file, 'INT-rb', { matter: row.matter,
        words: WORDS, by: 'account-manager' });
      const old = w.seats.pages;
      cut = await cutAt(n, w.run);
      for (let k = 0; k < 2; k += 1) await w.run().catch(() => {});
      const queued = JSON.parse(fs.readFileSync(w.file, 'utf8'))
        .clientQueue ?? [];
      for (const m of queued) {
        const page = Number(/Page (\d+)\.$/.exec(m.body.en)?.[1]);
        assert.ok(page > old, `cut ${n}: page ${page} left, old ${old}`);
      }
      assert.ok(queued.length > 0 || w.rows().length > 0,
        `cut ${n}: nothing sent and nobody told`);
    }
    assert.equal(cut, false, 'every write was cut');
  });
