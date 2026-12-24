import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { shapeFaults, ledgerFaults, namesFn, passedIn, attemptFaults,
  loadNoes } from './lib/owner-noes.mjs';

const root = (files) => {
  const dir = mkdtempSync(join(tmpdir(), 'noes-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
};
const entry = (o) => ({ id: 'a', no: '4aa', words: ['no'], instead: ['x'],
  block: { file: 'b.mjs', fn: 'stop' },
  attempt: { file: 'a.test.mjs', test: 'no a:' }, ...o });
const DIR = { 'b.mjs': 'export function stop() {}\n',
  'a.test.mjs': "import t from 'node:test';\n"
    + "import a from 'node:assert/strict';\n"
    + "t('no a: refused', () => a.ok(true));\n"
    + "t('no b: let through', () => a.ok(false));\n" };
const faults = (e, today = '2026-12-24') =>
  shapeFaults([e], root(DIR), today);

test('a whole entry has no fault', () => {
  assert.deepEqual(faults(entry()), []);
});
test('a no with neither block nor gap fails', () => {
  const [f] = faults(entry({ block: undefined, attempt: undefined }));
  assert.match(f, /no block/);
});
test('a gap passes until its date, then fails', () => {
  const g = entry({ block: undefined, attempt: undefined,
    gap: ['none yet'], due: '2026-12-28' });
  assert.deepEqual(faults(g), []);
  assert.match(faults(g, '2026-12-29')[0], /past due/);
});
test('a block naming a function that is not there fails', () => {
  const bad = entry({ block: { file: 'b.mjs', fn: 'halt' } });
  assert.match(faults(bad)[0], /halt is not in b\.mjs/);
  assert.equal(namesFn('const ROOT = 1;', 'ROOT'), true);
});
test('a block with no attempt, or no attempt file, fails', () => {
  assert.match(faults(entry({ attempt: undefined }))[0], /no attempt/);
  const gone = entry({ attempt: { file: 'z.test.mjs', test: 'no z:' } });
  assert.match(faults(gone)[0], /is missing/);
  const unwritten = entry({ attempt: { file: 'a.test.mjs',
    test: 'no z:' } });
  assert.match(attemptFaults([unwritten], root(DIR))[0], /did not run/);
});
test('a failed or skipped attempt is not a refusal', () => {
  const rows = [{ title: 'no a: x', ok: true },
    { title: 'no b: y', ok: false }, { title: 'no c: z', ok: null }];
  assert.equal(passedIn(rows, 'no a:'), true);
  assert.equal(passedIn(rows, 'no b:'), false);
  assert.equal(passedIn(rows, 'no c:'), false);
  assert.equal(passedIn(rows, 'no d:'), false);
});
test('the attempts are run: one let through fails', () => {
  const b = entry({ id: 'b', attempt: { file: 'a.test.mjs',
    test: 'no b:' } });
  const out = attemptFaults([entry(), b], root(DIR));
  assert.equal(out.length, 1);
  assert.match(out[0], /^b: .*not refused/);
});
test('a new entry is read within three days', () => {
  const ledger = '- **5bc** (2026-12-24) a\n- **5bd** (2026-12-25) b\n';
  const read = { upTo: '5bc', none: [] };
  assert.deepEqual(ledgerFaults(ledger, [], read, '2026-12-28'), []);
  assert.match(ledgerFaults(ledger, [], read, '2026-12-29')[0], /5bd/);
  const listed = [entry({ no: '5bd' })];
  assert.deepEqual(ledgerFaults(ledger, listed, read, '2027-01-09'), []);
  assert.deepEqual(ledgerFaults(ledger, [],
    { upTo: '5bc', none: ['5bd'] }, '2027-01-09'), []);
});
test('the list on file is well formed', () => {
  assert.ok(loadNoes('.').length > 80);
});
