// Ledger debt, worker 2 (LEDGER 4mx): 4uv (a pool source changes only by
// ingest, and the check that says so runs in npm run check), 4us (until
// launch no Claude call goes to the API), 4ua (the review step is held
// unless the config says otherwise).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { reviewHeld } from './lib/gen-loop-config.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const tracked = (dir) => execFileSync('git', ['ls-files', '-z', dir],
  { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0')
  .filter((f) => f && fs.existsSync(path.join(ROOT, f)));
const scripts = () => JSON.parse(read('package.json')).scripts;

/** Every script `name` runs, by following `npm run x` links. */
export function reaches(all, name, seen = new Set()) {
  if (seen.has(name) || !all[name]) return seen;
  seen.add(name);
  for (const m of all[name].matchAll(/npm run ([\w:-]+)/g)) {
    reaches(all, m[1], seen);
  }
  return seen;
}

test('4uv: the ingest check is a step of npm run check', () => {
  const s = scripts();
  assert.equal(s['pool:ing'], 'node tools/pool.mjs ingest-check');
  assert.ok(reaches(s, 'check').has('pool:ing'));
});

test('4uv: planted: a check script that lost the ingest step is caught',
  () => {
    const s = { ...scripts(), 'check:b': 'npm run pool && npm run test:b' };
    assert.ok(!reaches(s, 'check').has('pool:ing'));
  });

test('4us: no tracked file holds an Anthropic API key', () => {
  const KEY = /sk-ant-[A-Za-z0-9_-]{20,}/;
  const files = [...tracked('tools'), ...tracked('packages'),
    ...tracked('org'), ...tracked('apps'), ...tracked('docs')]
    .filter((f) => /\.(m?js|tsx?|json|md|ya?ml|sh|env)$/.test(f)
      && !/\/tests?\/|\.test\./.test(f)); // tests hold fake keys
  assert.ok(files.length > 1000);
  assert.deepEqual(files.filter((f) => KEY.test(read(f))), []);
  // built in parts so that this file holds no key pattern itself (4dl)
  assert.ok(KEY.test(`sk-${'ant'}-api03-abcdefghijklmnopqrstuvwx`));
});

test('4us: only chooseSession reaches the metered interface', () => {
  const OWN = /^packages\/queue\/src\/(metered|batch|choose)-session\.ts$/;
  const src = tracked('packages').concat(tracked('tools'), tracked('apps'))
    .filter((f) => /\.(m?js|tsx?)$/.test(f) && !OWN.test(f)
      && !/\/tests?\/|\.test\./.test(f));
  const CALL = /(?<![.\w])(meteredSession|batchRun)\(/;
  assert.deepEqual(src.filter((f) => CALL.test(read(f))), []);
  assert.match(read('packages/host-prod/src/build.ts'),
    /chooseSession\(vendors\.metered/);
});

test('4us: no source reads an API key from the environment', () => {
  const src = tracked('packages').concat(tracked('tools'))
    .filter((f) => /\.(m?js|tsx?)$/.test(f)
      && !/\/tests?\/|\.test\./.test(f));
  const READ = /process\.env\.ANTHROPIC_API_KEY|env\[['"]ANTHROPIC_API_KEY/;
  assert.deepEqual(src.filter((f) => READ.test(read(f))), []);
  assert.ok(READ.test('const k = process.env.ANTHROPIC_API_KEY;'));
});

test('4ua: the review step is held unless the config lifts it', () => {
  assert.equal(reviewHeld({}), true);
  assert.equal(reviewHeld({ reviewHold: {} }), true);
  assert.equal(reviewHeld({ reviewHold: { held: true } }), true);
  assert.equal(reviewHeld({ reviewHold: { held: false } }), false);
  const c = JSON.parse(read('org/gen-loop.json'));
  assert.equal(c.reviewHold.held, true);
});
