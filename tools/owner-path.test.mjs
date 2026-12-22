// LEDGER 4si: where a rule asks for it (`ownerPath` on its map row), a
// done record files a run made the way the owner tests it. The done gate
// (tools/done-gate.mjs) refuses the record without one.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ownerPathProblems, ownerPathRules } from './lib/owner-path.mjs';

const files = (map) => ({ existsSync: (p) => p in map,
  readFileSync: (p) => map[p] });
const rec = (extra) => ({ status: 'done', date: '2026-12-23',
  ledger: ['4zz'], ...extra });
const RULES = new Set(['4zz']);
const check = (r, map = {}) => ownerPathProblems(r, RULES, files(map));

test('a done record for such a rule needs the run', () => {
  assert.match(check(rec()).join(), /owner-path run.*4zz/);
});
test('the run must be a file, filed on the record day', () => {
  assert.match(check(rec({ ownerPath: 'a.txt' })).join(), /missing/);
  const old = { 'a.txt': 'filed: 2026-12-22\nrun' };
  assert.match(check(rec({ ownerPath: 'a.txt' }), old).join(), /2026-12-23/);
  const good = { 'a.txt': 'filed: 2026-12-23\nrun' };
  assert.deepEqual(check(rec({ ownerPath: 'a.txt' }), good), []);
});
test('other rules, earlier days and open records are not asked', () => {
  assert.deepEqual(check(rec({ ledger: ['4aa'] })), []);
  assert.deepEqual(check(rec({ date: '2026-12-22' })), []);
  assert.deepEqual(check(rec({ status: 'not done' })), []);
});
test('the map names 4si and 4lc as rules that ask', () => {
  const real = ownerPathRules();
  assert.ok(real.has('4si') && real.has('4lc'));
});
test('the done gate fails a record with no owner-path run', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  fs.writeFileSync(path.join(dir, 'x.json'), JSON.stringify(rec({
    unit: 'x', branch: 'b', sha: 's', ledger: ['4lc'], checks: [],
    live: 'package.json', review: 'r', gaps: [] })));
  assert.throws(() => execFileSync('node', ['tools/done-gate.mjs', dir],
    { encoding: 'utf8', stdio: 'pipe' }), (e) => /owner-path/.test(e.stdout));
});
