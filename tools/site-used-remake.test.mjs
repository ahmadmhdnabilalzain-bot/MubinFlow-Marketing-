// A source ruled against that make does not rewrite: its maker has the
// ruling whole and the old document, the asker checks the changed one, and
// the ruled version is not built on. Stand-in seats, USD 0.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { had, ruled } from './lib/had-testkit.mjs';
import { clockHandOvers } from './lib/hand-over-clock.mjs';
import { usedRows } from './lib/site-used.mjs';

const AT = 'assessment-website@1';
const RULING = 'RULING-WORDS: name the menu in full.';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'remake-'));

/** `takes`: does the asker take the changed document. `filed`: the order
 * files the source. */
function world({ takes = true, filed = false, same = false } = {}) {
  const dir = tmp();
  const calls = [];
  const filings = [];
  const old = JSON.stringify({ finding: 'the menu is hidden' });
  const order = { jobNumber: 'J1', talks: [] };
  if (filed) {
    fs.writeFileSync(path.join(dir, 'a.json'), old);
    order.records = [{ kind: 'make', artifact: 'assessment-website',
      role: 'web-developer', round: 1, files: ['a.json'] }];
  }
  const seat = async (s) => {
    calls.push(s);
    if (s.step === 'used-website-brief') {
      return JSON.stringify({ [AT]: { words: 'It names no menu.',
        wrong: true }, own: { wrong: false } });
    }
    if (s.step === 'used-answer') {
      return '{"wrong":false,"words":"The menu is on the page."}';
    }
    if (s.step === 'used-read') {
      return '{"settled":false,"words":"Still no menu."}';
    }
    if (s.step === 'used-rule') return ruled(RULING, false);
    if (s.step === 'used-remake') {
      // declared, as the closed form asks
      const declare = (document) => JSON.stringify({
        kind: 'document', document });
      return declare(same ? old
        : JSON.stringify({ finding: 'MENU-NAMED' }));
    }
    if (s.step === 'used-check') {
      return JSON.stringify({ settled: takes, words: 'Read it.' });
    }
    return had('I have the ruling.');
  };
  const stored = { body: JSON.parse(old), envelope: {
    artifact: 'assessment-website', version: 1, author: 'web-developer' } };
  const store = { list: async (_c, _k, of) => ({ ok: true,
    records: [stored, ...filings].filter(of).map((record) => ({ record })) }),
    create: async (_c, _k, record) => {
      filings.push(record);
      return { ok: true };
    } };
  const ctx = { order, save: () => {}, seat, cacheDir: tmp(),
    file: path.join(dir, 'order.json') };
  const run = () => usedRows(ctx, { client: 'c1', store }, 'website-brief',
    'account-manager', [`add to \`used\` your own sentence for ${AT}: `
    + 'what you took from it'],
    { envelope: { builtFrom: [] }, body: { aim: 'show the menu' } });
  const of = (step) => calls.filter((c) => c.step === step);
  return { run, order, of, dir, filings };
}

test('the maker has the ruling whole and the old document, the asker '
  + 'checks the changed one, the old one is not built on', async () => {
  const w = world();
  const got = await w.run();
  assert.match(got.hold, /new version on a ruling; the next run reads it/);
  const [make] = w.of('used-remake');
  assert.equal(make.role, 'web-developer');
  assert.ok(make.task.includes(RULING));
  assert.match(make.task, /the menu is hidden/);
  const [check] = w.of('used-check');
  assert.equal(check.role, 'account-manager');
  assert.match(check.task, /MENU-NAMED/);
  assert.ok((await w.run()).hold, 'a later run builds on it no more');
  assert.equal(w.of('used-remake').length, 1, 'and buys nothing twice');
  const [next] = w.filings;
  assert.deepEqual([w.filings.length, next.body.finding,
    next.envelope.version, next.envelope.status],
  [1, 'MENU-NAMED', 2, 'signed-off']);
});

test('a filed source gets the next round, signed by that yes', async () => {
  const w = world({ filed: true });
  await w.run();
  const r = w.order.records.at(-2);
  assert.deepEqual([r.kind, r.role, r.round, r.files],
    ['make', 'web-developer', 2, ['a.r2.json']]);
  assert.match(fs.readFileSync(path.join(w.dir, 'a.r2.json'), 'utf8'),
    /MENU-NAMED/);
  const signed = w.order.records.at(-1);
  assert.deepEqual([signed.kind, signed.role, signed.version],
    ['sign-off', 'account-manager', 2]);
});

for (const [name, over, tries] of [['the asker refuses', { takes: false }, 3],
  ['nothing changed', { same: true }, 2]]) {
  test(`${name}: held, tried again within the talk's count`, async (c) => {
    c.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const w = world(over);
    // a side that says the very same words again waits its gap, 6 h at most
    for (let i = 0; i < 6; i += 1) {
      assert.ok((await w.run()).hold);
      c.mock.timers.tick(360 * 60_000);
    }
    const n = w.of('used-remake').length;
    assert.equal(n, tries);
    assert.ok(w.order.talks.every((t) => !(t.stands === false && t.acted)));
    assert.equal(w.order.records, undefined);
  });
}

test('the clock keeps the row of a ruling not yet met', async () => {
  const file = path.join(tmp(), 'order.json');
  const id = `hand-over/${AT}>account-manager`;
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1', records: [],
    talks: [{ id, channel: 'hand-over', asker: 'account-manager',
      to: 'web-developer', state: 'confirmed', stands: false, turns: [] }],
    approvals: [{ kind: 'held', order: 'J1', matter: id,
      seat: 'web-developer' }] }));
  await clockHandOvers(file, 'J1', { ask: async () => assert.fail('asked') });
  const rows = () => JSON.parse(fs.readFileSync(file, 'utf8')).approvals;
  assert.equal(rows().length, 1);
});
