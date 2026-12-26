// The launch through the order's own port (W-GO-LIVE): which step is due
// and the whole scripted run against the stand-in host.
import assert from 'node:assert';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { register } from 'tsx/esm/api';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launchDue, launchRound } from './lib/site-launch-due.mjs';
import { watchLaunch } from './lib/site-launch-step.mjs';

// the launch package is TypeScript
register();
const env = { MARKETING_SITE_STAGING_ACCOUNT_ID: 'ours' };
const record = { artifact: 'website-build', buildDir: 'build',
  finished: 't1' };
const order = (more = {}) => ({ signed: ['website-build'],
  records: [record], ...more });
const STAMP = '1|build|t1';
// the orders here are not on disk: their build folder is nowhere
const FILE = 'no-such-folder/order.json';

test('no launch step without the staging account set', () => {
  assert.strictEqual(launchDue(order(), FILE, {}), null);
});

test('staging comes first, live only after that build is approved', () => {
  assert.strictEqual(launchDue(order(), FILE, env), 'site-staging');
  const staged = { siteLaunch: { staging: { stamp: STAMP } },
    hosting: { host: 'cloudflare' } };
  assert.strictEqual(launchDue(order(staged), FILE, env), null);
  assert.strictEqual(launchDue(order({ ...staged,
    approved: { stamp: '0|old|t0' } }), FILE, env), null);
  const yes = { approved: { stamp: STAMP, at: 't2' } };
  assert.strictEqual(launchDue(order({ ...staged, ...yes }), FILE, env),
    null);
  assert.strictEqual(launchDue(order({ ...staged, ...yes, ownSite: true,
    orderId: 'mubinflow-ae-site' }), FILE, env), 'site-live');
});

test('a build taken down by hand is not put up again', () => {
  const back = order({ approved: { stamp: STAMP },
    hosting: { host: 'cloudflare' },
    siteLaunch: { staging: { stamp: STAMP }, rolledBack: STAMP } });
  assert.strictEqual(launchDue(back, FILE, env), null);
});

test('each build and each request back is a step of its own', () => {
  assert.strictEqual(launchRound(order()), 1);
  assert.strictEqual(launchRound(order({ records: [record, record] })), 2);
  assert.strictEqual(launchRound(order({ siteLaunch: {
    rollbackAsked: 1700 } })), 1700);
});

// the alert's second route: our own read of the live form
test('a stuck request reaches the team once a day, mail or not', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'watch-'));
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'build'));
  fs.writeFileSync(path.join(dir, 'build.server.json'),
    JSON.stringify({ form: { id: 'contact' } }));
  fs.writeFileSync(file, JSON.stringify(order({ siteLaunch: { live: {
    url: 'https://www.demo.example', mark: 'm1' } } })));
  const told = [], seen = [];
  let now = Date.parse('2030-01-01T00:00:00Z');
  const deps = { tools: { now: () => now },
    tell: async (...a) => told.push(a), http: async (r) => {
      seen.push(r);
      return { status: 200, headers: {}, body: new TextEncoder()
        .encode(JSON.stringify({ ready: true, overdue: 2 })) };
    } };
  const look = () => watchLaunch({ file, jobNumber: 'J-1', deps });
  await look();
  now += 60_000;
  await look();
  now += 2 * 3_600_000;
  await look();
  assert.strictEqual(seen.length, 2);
  assert.strictEqual(seen[0].headers['x-mf-launch-test'], 'm1');
  assert.strictEqual(told.length, 1);
  assert.match(told[0][2], /2 form request/);
  fs.rmSync(dir, { recursive: true, force: true });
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
