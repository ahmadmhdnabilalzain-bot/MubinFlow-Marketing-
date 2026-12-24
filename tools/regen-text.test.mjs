// One command remakes what hangs on a pack's text, and its check names
// what is stale in one line.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { record } from './lib/regen-record.mjs';
import { COMMAND, STEPS, line, regenerate, stale } from './regen-text.mjs';

const steps = [{ name: 'a', make: ['A'], check: ['a'] },
  { name: 'b', make: ['B'], check: ['b'] }];
const answers = (bad) => (args) => ({
  status: bad.has(args[0]) ? 1 : 0, stdout: '', stderr: '' });

test('the check names each stale part and the command', () => {
  assert.deepEqual(stale(steps, answers(new Set(['b']))), ['b']);
  assert.equal(line(['a', 'b']), `stale: a, b. Run: ${COMMAND}`);
  assert.equal(line([]), 'generated text is current');
});

test('a part that stays stale or fails is reported, never hidden', () => {
  assert.equal(regenerate(steps, answers(new Set(['b']))).failed, 'b');
  assert.equal(regenerate(steps, answers(new Set(['A']))).failed, 'a');
  assert.equal(regenerate(steps, answers(new Set())).ok, true);
});

test('the command and the CI step are wired', () => {
  assert.equal(STEPS.length, 5);
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  assert.equal(pkg.scripts['gen:text'], 'node tools/regen-text.mjs');
  assert.match(pkg.scripts['check:n1'], /gen:text:chk/);
  const ci = fs.readFileSync('.github/workflows/check.yml', 'utf8');
  assert.match(ci, /npm run gen:text\n[\s\S]{0,200}git status --porcelain/);
});

test('the tree as it stands is current', { timeout: 120_000 }, () => {
  assert.equal(line(stale()), 'generated text is current');
});

test('the changed files are recorded by one batch; a refusal fails', () => {
  const calls = [];
  const run = (...a) => { calls.push(a[0]); return a[0] === 'ingest-changed'
    ? 1 : 0; };
  const file = { file: 'a.md', service: 'website', segment: 'craft' };
  assert.equal(record('.', run, [file, { ...file, file: 'b.md' }]), 1);
  assert.deepEqual(calls, ['ingest-generated', 'ingest-changed']);
});
