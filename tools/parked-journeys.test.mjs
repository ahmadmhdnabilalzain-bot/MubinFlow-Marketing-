// A journey that is parked is parked by a ledger ruling and says so in
// its title, so a run shows it (never a silent skip). This reads the
// journeys, finds every skip, and fails when one does not cite a ledger
// entry that exists, or when a PARKED marker names no skip.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { skipFaults } from './lib/journey-skips.mjs';

const ledger = fs.readFileSync('LEDGER.md', 'utf8');
const files = fs.readdirSync('tests/journeys').filter((f) =>
  f.endsWith('.test.ts')).map((f) => `tests/journeys/${f}`);

test('every skipped journey step is PARKED with ledger ids that exist',
  () => {
    const found = files.map((f) => ({ f,
      ...skipFaults(fs.readFileSync(f, 'utf8'), ledger) }));
    assert.deepEqual(found.flatMap((x) => x.faults.map((m) =>
      `${x.f}: ${m}`)), []);
    assert.ok(found.reduce((n, x) => n + x.parked, 0) >= 2,
      'the ads journeys are parked and named');
  });

test('planted: every form of skip with no reason is caught', () => {
  for (const text of ['it.skip("waits", () => {});',
    'test.skip("waits", () => {});', 'describe.skipIf(x)("a", f);',
    'it.runIf(x)("a", f);', 'it.todo("later");', 'xit("a", f);',
    'it.each(a).skip("b", f);', 'it.fixme("b", f);',
    'it("a", (ctx) => { ctx.skip(); });', 'it("a", { skip: true }, f);']) {
    assert.equal(skipFaults(text, ledger).faults.length, 1, text);
  }
});

test('a live run that says when it is skipped is taken', () => {
  const text = 'describe.skipIf(!live)("x (skipped unless L=1)", f);';
  assert.deepEqual(skipFaults(text, ledger).faults, []);
});
