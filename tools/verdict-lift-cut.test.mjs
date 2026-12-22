// LEDGER 4wp: no verdict made before the 4vx lift counts for anything.
// Every verdict reader asks tools/lib/verdict-void.mjs, so the rule is
// one cut: the day the hold lifts, org/verdict-void.json `before` must
// move to that moment. A hold file that is open without a `liftedOn`,
// or with an earlier cut, fails here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VOID } from './lib/verdict-void.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOLD = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/judging-hold.json'), 'utf8'));

/** Why old verdicts could count once the hold is open; [] when not. */
export function liftCutProblems(hold, before) {
  if (hold.held !== false) return [];
  const lift = Date.parse(hold.liftedOn ?? '');
  if (!Number.isFinite(lift)) {
    return ['the hold is open with no `liftedOn` time (4wp)'];
  }
  return Date.parse(before) >= lift ? [] : [`verdicts made between ${
    before} and the lift at ${hold.liftedOn} would count (4wp): move `
    + '`before` in org/verdict-void.json to the lift time'];
}

test('4wp: the verdict cut is not older than the lift', () => {
  assert.deepEqual(liftCutProblems(HOLD, VOID.before), []);
});

test('4wp planted: an open hold keeping the old cut is refused', () => {
  const cut = '2026-12-18T03:00:00Z';
  const open = { held: false, liftedOn: '2026-12-23T08:00:00Z' };
  assert.match(liftCutProblems(open, cut)[0], /would count/);
  assert.match(liftCutProblems({ held: false }, cut)[0], /liftedOn/);
  assert.deepEqual(liftCutProblems(open, '2026-12-23T08:00:00Z'), []);
});
