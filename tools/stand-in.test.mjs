// LEDGER 4lm: our own site's test case skips sign-up, the intake chat
// and payment; the lead's written brief stands in. `stand-in` records
// it on an open own-site order and nothing else: every record and the
// intake history stay, a client order or a paid or read-back order is
// refused, and the holds lift by their own code. Nothing is paid.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { standInCommand, standInProblems } from
  './lib/stand-in-command.mjs';
import { payHolds } from './lib/pay-first.mjs';
import { readBackHolds } from './lib/read-back.mjs';
import { openOrder, read, workdir, write } from './lib/make-testkit.mjs';

const quiet = async (fn) => {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try { await fn(); } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
};
const deps = { read, write };

/** An open own-site order on a chat intake: unpaid, read-back waiting,
 * with a record and an intake history to keep. */
function ownSite(change = {}) {
  const w = workdir('stand-in');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir, {}, { job: 'agency-only', unpaid: true });
  const brief = path.join(w.dir, 'brief.json');
  fs.writeFileSync(brief, '{"brief":"our own site"}\n');
  write(file, { ...read(file), payments: [], records: [{ artifact:
    'client-brief', kind: 'make', done: true }], intakeHistory: [{ at:
    'then' }], readBack: { status: 'awaiting-client' }, ...change });
  return { file, brief };
}
const opts = (brief) => ({ brief, by: 'lead' });

test('4lm: the stand-in is recorded, every record and the history stay, '
  + 'and both holds lift', async () => {
  const o = ownSite();
  const before = read(o.file);
  assert.ok(payHolds(before, 'concept-preview').length > 0);
  assert.ok(readBackHolds(before, 'concept-preview').length > 0);
  const r = await quiet(() => standInCommand(o.file, opts(o.brief), deps));
  assert.equal(r.code, 0, r.out);
  const after = read(o.file);
  assert.deepEqual(after.standIn, { file: o.brief, by: 'lead' });
  assert.deepEqual(after.records, before.records);
  assert.deepEqual(after.intakeHistory, before.intakeHistory);
  assert.deepEqual(after.intake, before.intake);
  assert.deepEqual(payHolds(after, 'concept-preview'), []);
  assert.deepEqual(readBackHolds(after, 'concept-preview'), []);
  const logs = fs.readdirSync(`${o.file}.store`, { recursive: true })
    .map((f) => path.join(`${o.file}.store`, f))
    .filter((f) => fs.statSync(f).isFile());
  assert.ok(logs.some((f) => fs.readFileSync(f, 'utf8')
    .includes('stand-in')), 'the job history holds the event');
});

test('4lm: a client order, a paid order and a confirmed read-back are '
  + 'refused, and nothing is written', async () => {
  const cases = [
    ['a client order', { ownSite: false }, /own site only/],
    ['a paid order', { payments: [{ order: 'demo-bakery-site', paid: true }] },
      /paid by a verified/],
    ['a confirmed read-back', { readBack: { status: 'confirmed' } },
      /read-back is confirmed/],
    ['a recorded stand-in', { standIn: { file: 'x', by: 'y' } },
      /already recorded/]];
  for (const [name, change, why] of cases) {
    const o = ownSite(change);
    const was = fs.readFileSync(o.file, 'utf8');
    const r = await quiet(() => standInCommand(o.file, opts(o.brief),
      deps));
    assert.equal(r.code, 1, name);
    assert.match(r.out, why, name);
    assert.equal(fs.readFileSync(o.file, 'utf8'), was, name);
  }
});

test('4lm: the brief must be a file with content and the author named',
  async () => {
    const o = ownSite();
    const empty = path.join(path.dirname(o.file), 'empty.json');
    fs.writeFileSync(empty, '');
    for (const bad of [{ by: 'lead' }, { brief: empty, by: 'lead' },
      { brief: '/no/such/file', by: 'lead' }, { brief: o.brief },
      { brief: o.brief, by: '  ' }]) {
      assert.ok(standInProblems(read(o.file), bad).length > 0,
        JSON.stringify(bad));
    }
    assert.deepEqual(standInProblems(read(o.file), opts(o.brief)), []);
  });

test('4lm: a client order with a stand-in field still holds, as before',
  () => {
    const o = ownSite({ ownSite: false, standIn: { file: 'x', by: 'y' } });
    const order = read(o.file);
    assert.ok(payHolds(order, 'concept-preview').length > 0);
    assert.ok(readBackHolds(order, 'concept-preview').length > 0);
  });
