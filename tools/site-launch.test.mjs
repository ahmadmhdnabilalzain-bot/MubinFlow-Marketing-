// The launch through the order's own port (W-GO-LIVE): which step is due
// and the whole scripted run against the stand-in host.
import assert from 'node:assert';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { launchDue } from './lib/site-launch-due.mjs';

const env = { MARKETING_SITE_STAGING_ACCOUNT_ID: 'ours' };
const record = { artifact: 'website-build', buildDir: 'build',
  finished: 't1' };
const order = (more = {}) => ({ signed: ['website-build'],
  records: [record], ...more });
const STAMP = '1|build|t1';

test('no launch step without the staging account set', () => {
  assert.strictEqual(launchDue(order(), {}), null);
});

test('staging comes first, live only after that build is approved', () => {
  assert.strictEqual(launchDue(order(), env), 'site-staging');
  const staged = { siteLaunch: { staging: { stamp: STAMP } },
    hosting: { host: 'cloudflare' } };
  assert.strictEqual(launchDue(order(staged), env), null);
  assert.strictEqual(launchDue(order({ ...staged,
    approved: { stamp: '0|old|t0' } }), env), null);
  assert.strictEqual(launchDue(order({ ...staged,
    approved: { stamp: STAMP } }), env), 'site-live');
});

test('a build taken down by hand is not put up again', () => {
  const back = order({ approved: { stamp: STAMP },
    hosting: { host: 'cloudflare' },
    siteLaunch: { staging: { stamp: STAMP }, rolledBack: STAMP } });
  assert.strictEqual(launchDue(back, env), null);
});

test('the whole run: staging, live, a second version and back', () => {
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    'tools/site-launch-scenario.mjs'], { encoding: 'utf8',
    cwd: new URL('..', import.meta.url), timeout: 90_000 });
  assert.strictEqual(r.status, 0, r.stderr);
  const said = r.stdout.replace(/\n {8}/g, ' ');
  for (const line of [/5 hourly job has run: site-live -> live/,
    /writes made by the repeat: 0/,
    /8 [^\n]*answered 500\n {4}live address: 200 First words/,
    /9 [^\n]*-> live[^]*?live address: 200 Second words/,
    /10 [^\n]*rolled back[^\n]*\n {4}live address: 200 First words/,
    /mail sent by the launch checks: 0/,
    /a token on the order file: false/]) assert.match(said, line);
});
