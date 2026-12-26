// A row passes only when both planted runs gave a result: a run that
// crashed or hung proves nothing (LEDGER 5dp).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { verdictOf } from './lib/talk-verdict.mjs';

const ROOT = new URL('..', import.meta.url).pathname;

const mark = { ruled: 1, reached: 1, talk: { stands: false } };
const same = { ruled: 1, talk: { stands: false } };

test('the maker got the ruling and an unchanged piece is not taken', () => {
  assert.equal(verdictOf(mark, same), 'PASS');
});

test('a second run that crashed or hung is no pass', () => {
  assert.match(verdictOf(mark, { ruled: 0, error: 'killed' }),
    /^NOT PROVEN the unchanged run gave no ruling killed/);
});

test('a seat that repeats its answer for ever is a fail', () => {
  assert.equal(verdictOf(mark, { looped: true, calls: 201 }),
    'FAIL never ends: stopped at 201 calls');
});

// a consult asked again and again, as a runner with no limit would
const LOOP = `import { plant } from './tools/talk-probes/plant.mjs';
const ask = plant(async () => 'consult');
for (;;) await ask('reviewer');`;

test('the plant stops a talk that never ends, and prints the calls', () => {
  const out = execFileSync(process.execPath, ['--input-type=module', '-e',
    LOOP], { cwd: ROOT, encoding: 'utf8', timeout: 60000,
    env: { ...process.env, TALK_PLANT: 'same', TALK_CAP: '50' } });
  const got = JSON.parse(/^PLANT (.*)$/m.exec(out)[1]);
  assert.deepEqual([got.looped, got.calls], [true, 51]);
});
