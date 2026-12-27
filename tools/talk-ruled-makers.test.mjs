// A consult ruled "does not stand" reaches the one who made the piece, on
// the real logo order and the real approve command; stand-ins, no paid call.
import { wordsOf } from './lib/refused-testkit.mjs';
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { approveCommand } from './lib/approve-command.mjs';
import { makers, orderStore } from './lib/logo-run.mjs';
import { cafeSheet } from './lib/logo-fixture.mjs';
import { standInRoutes } from './lib/logo-standin-routes.mjs';
import { standInGuide, standInSymbols }
  from './lib/logo-symbol-sample.mjs';
import { talkProblems } from './lib/talks.mjs';

const RULING = 'The layout must be stacked.';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-'));

/** A seat that doubts three times, is ruled against, then takes it. */
function seats(log, colleague = 'copywriter') {
  let reviews = 0;
  return async (i) => {
    log.push(i);
    if (i.kind === 'review') {
      reviews += 1;
      return reviews > 4 || log.some((x) => x.kind === 'rule')
        ? { verdict: 'approve', reasons: ['It now holds.'] }
        : { verdict: 'consult', reasons: ['one doubt'], consult:
          { seat: colleague, question: 'Does the name read?' } };
    }
    if (i.kind === 'rule') return { stands: false, words: RULING };
    if (i.kind === 'have') return { confirmed: true, words: 'I have it.' };
    if (i.kind === 'consult') {
      return { stance: 'approve', reasons: ['it reads'] };
    }
    if (i.kind === 'remake') return { words: 'The changed document.' };
    return { words: 'I changed it as ruled.', settled: true,
      confirmed: true };
  };
}

test('logo: the designer changes the kit and the asker reads it',
  async () => {
    const st = orderStore(tmp());
    const log = [];
    const asked = [];
    const ask = async (task) => {
      asked.push(task);
      return JSON.stringify(/Make set/.test(task) ? standInRoutes(1)
        : { route: { layout: 'stack' } });
    };
    st.put('sheet.json', cafeSheet());
    const m = makers({ st, ask, seatAsk: seats(log),
      symbols: standInSymbols(standInGuide(tmp())) });
    assert.deepEqual(await m.routes('c', 'o', 1), { ok: true });
    st.put('pick.json', { concept: st.get('sets.json')[0].routes[0].id });
    assert.equal((await m.kit()).ok, true);
    assert.deepEqual(await m.approve(), { ok: true });
    assert.ok(asked.some((t) => t.includes(RULING)), 'the designer got it');
    const talk = st.get('talks.json')[0];
    assert.ok(talk.acted);
    assert.ok(talk.turns.some((x) => x.by === 'logo-designer'
      && x.text === 'I changed it as ruled.'));
    assert.deepEqual(talkProblems([talk]), []);
    assert.equal(Object.values(st.get('overrides.json'))[0].layout, 'stack');
  });

function command(record, colleague) {
  const dir = tmp();
  const doc = path.join(dir, 'copy.md');
  fs.writeFileSync(doc, 'The first document.');
  let order = { jobNumber: 'J1', signed: [], approvals: [],
    records: [{ artifact: 'website-copy', kind: 'make', files: [doc],
      ...record }] };
  const log = [];
  const run = (subject = 'website-copy') => approveCommand(
    path.join(dir, 'order.json'), subject, {}, { ask: seats(log, colleague),
      needsOf: () => ({ needs: [] }),
      read: () => structuredClone(order),
      write: (_f, o) => { order = structuredClone(o); } });
  return { run, log, order: () => order };
}

test('approve: the seat on the record remakes it and the asker reads it',
  async () => {
    const c = command({ role: 'copywriter' });
    await c.run();
    const remake = c.log.find((i) => i.kind === 'remake');
    assert.equal(remake.seat, 'copywriter');
    assert.equal(wordsOf(remake.question), RULING);
    const made = c.order().records.at(-1);
    assert.equal(made.role, 'copywriter');
    assert.equal(fs.readFileSync(made.files[0], 'utf8'),
      'The changed document.');
    assert.ok(c.order().talks[0].acted);
    assert.deepEqual(talkProblems(c.order().talks), []);
  });

test('approve: a record that names no maker is refused at the start',
  async () => {
    const c = command({});
    await c.run();
    assert.equal(process.exitCode, 1);
    process.exitCode = 0;
    assert.equal(c.log.length, 0);
  });

test('approve: a ruled picture piece stays held, nothing is written over it',
  async () => {
    const c = command({ role: 'copywriter', artifact: 'campaign-build' },
      'marketing-analyst');
    await c.run('campaign-build');
    assert.ok(!c.log.some((i) => i.kind === 'remake'));
    assert.match(talkProblems(c.order().talks).join(), /ruled and not acted/);
    process.exitCode = 0;
  });
