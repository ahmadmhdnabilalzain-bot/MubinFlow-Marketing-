// What was bought comes back by itself: the host's sweep looks at every
// unfinished paid job when it is due, collects it, tells once from the
// third look, and never buys. A scripted fal, real records, a moved clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import './lib/gate-testkit.mjs';
import { madeBytes } from './lib/paid-kill-fal.mjs';
import { seed } from './lib/paid-kill-roads.mjs';
import { sweepPaid } from './lib/paid-sweep.mjs';
import { atPlace } from './lib/paid-place.mjs';
import { withUsage } from './lib/usage.mjs';

const RUN = new URL('./lib/paid-kill-run.mjs', import.meta.url).pathname;
const MIN = 60_000;

/** A run of `road` that dies at write `at` (or on the provider's taking). */
function died(road, root, at, env = {}) {
  const got = spawnSync(process.execPath, ['--import', 'tsx', RUN, road,
    root, String(at)], { env: { ...process.env, ...env } });
  return got.signal === 'SIGKILL';
}

const files = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir,
  { recursive: true, withFileTypes: true }) : []).filter((e) => e.isFile())
  .map((e) => path.join(e.parentPath, e.name));
const records = (root) => files(path.join(root, 'work', 'paid-jobs'))
  .filter((f) => /paid-jobs\/[0-9a-f]+\.json$/.test(f))
  .map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const rows = (root) => files(path.join(root, 'work'))
  .filter((f) => /(held|order)\.json$/.test(f))
  .flatMap((f) => {
    const x = JSON.parse(fs.readFileSync(f, 'utf8'));
    return Array.isArray(x) ? x : x.approvals ?? [];
  }).filter((r) => r.kind === 'held');

/** A film run killed at the first write after the job's id was saved. */
function deadAfterId() {
  for (let at = 1; at < 60; at += 1) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-sweep-'));
    seed(path.join(root, 'work'));
    died('film-direct', root, at);
    if (records(root).some((r) => r.job && !r.saved)) return root;
    fs.rmSync(root, { recursive: true, force: true });
  }
  throw new Error('no write leaves an id and no bytes');
}

/** The provider as the sweep meets it: `state()` is 'working' or 'done'. */
function provider(state) {
  const seen = [];
  const http = async (r) => {
    seen.push(r.method);
    const json = (body) => ({ status: 200, headers: {},
      body: Buffer.from(JSON.stringify(body)) });
    if (r.url.includes('files.fal.media')) {
      return { status: 200, headers: {}, body: madeBytes(1, 'mp4') };
    }
    if (r.url.endsWith('/status')) {
      return json({ status: state() === 'done' ? 'COMPLETED'
        : 'IN_PROGRESS' });
    }
    return json({ video: { url: 'https://files.fal.media/r-1.mp4' } });
  };
  return { http, seen };
}

const sweep = (root, at, p) => sweepPaid({ now: () => at,
  dir: path.join(root, 'work', 'paid-jobs'), http: p.http });

test('40 hours of sweeps, no other run: looks at 10 min, 1 h, 6 h, then '
  + 'every 6; one row from the third; never buys', async () => {
  const root = deadAfterId();
  const sent = Date.parse(new Date(records(root)[0].since).toISOString());
  const p = provider(() => 'working');
  const looked = [];
  for (let m = 1; m <= 40 * 60; m += 1) {
    const before = p.seen.length;
    await sweep(root, sent + m * MIN, p);
    if (p.seen.length > before) looked.push(m);
    if (m === 61) assert.equal(rows(root).length, 0, 'no row before three');
  }
  assert.deepEqual(looked, [10, 60, 360, 720, 1080, 1440, 1800, 2160]);
  assert.equal(rows(root).length, 1);
  assert.match(rows(root)[0].why, /paid, still working since/i);
  assert.ok(p.seen.every((x) => x === 'GET'), 'a look never sends');
  fs.rmSync(root, { recursive: true, force: true });
});

test('a make that died after the id is collected once by the sweep, and '
  + 'its row closes', async () => {
  const root = deadAfterId();
  const sent = Date.parse(records(root)[0].since);
  let state = 'working';
  const p = provider(() => state);
  for (const m of [10, 60, 360]) await sweep(root, sent + m * MIN, p);
  assert.equal(rows(root).length, 1);
  state = 'done';
  await sweep(root, sent + 720 * MIN, p);
  assert.deepEqual(rows(root), []);
  const got = p.seen.length;
  await sweep(root, sent + 1500 * MIN, p);
  assert.equal(p.seen.length, got, 'collected once');
  assert.ok(p.seen.every((x) => x === 'GET'));
  assert.equal(records(root)[0].saved, 1);
  fs.rmSync(root, { recursive: true, force: true });
});

test('two sweeps at once: one looks', async () => {
  const root = deadAfterId();
  const at = Date.parse(records(root)[0].since) + 10 * MIN;
  const p = provider(() => 'working');
  await Promise.all([sweep(root, at, p), sweep(root, at, p)]);
  assert.equal(p.seen.length, 1);
  fs.rmSync(root, { recursive: true, force: true });
});

test('a make that died after the mark has its row from the sweep alone',
  async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-sweep-'));
    seed(path.join(root, 'work'));
    assert.ok(died('film-direct', root, 0, { DIE_ON_SUBMIT: '1' }));
    const p = provider(() => 'done');
    await sweep(root, Date.now(), p);
    await sweep(root, Date.now() + 40 * 60 * MIN, p);
    assert.equal(rows(root).length, 1);
    assert.match(rows(root)[0].why, /sent, answer lost/i);
    assert.equal(p.seen.length, 0);
    fs.rmSync(root, { recursive: true, force: true });
  });

test('a sweep while the make is still running neither looks nor buys',
  async () => {
    const media = await import('../packages/media-gen/src/index.ts');
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-sweep-'));
    const jobs = path.join(root, 'paid-jobs');
    const looked = [];
    let finish;
    const gate = new Promise((done) => { finish = done; });
    const make = provider(() => 'done');
    const http = async (r) => {
      looked.push(r.method);
      // the job is taken, then the status read hangs while the sweep runs
      if (r.url.endsWith('/status')) await gate;
      return make.http(r);
    };
    const submit = async (r) => (r.method === 'POST' ? { status: 200,
      headers: {}, body: Buffer.from(JSON.stringify({ request_id: 'r-1',
        status_url: 'https://queue.fal.run/x/requests/r-1/status',
        response_url: 'https://queue.fal.run/x/requests/r-1',
        cancel_url: 'https://queue.fal.run/x/requests/r-1/cancel' })) }
      : http(r));
    const op = media.planFalOp('nano_banana_3', 'generate',
      { prompt: 'a loaf' }, { check: { notes: [], sections: [] } });
    const running = withUsage({ job: 'INT-run', step: 's', root }, () =>
      atPlace('running/1', () => media.runFalOp({ client: 'agency',
        planId: 'p', key: 'k', http: submit, jobs, timeoutMs: 100_000,
        filmDelivery: 'inline', sleep: async () => {}, ceilings: {},
        references: [] }, op)));
    while (!looked.length) await new Promise((r) => setTimeout(r, 20));
    const p = provider(() => 'done');
    const got = await sweepPaid({ dir: jobs, http: p.http,
      now: () => Date.now() + 40 * 3_600_000 });
    assert.deepEqual(got.map((x) => x.state), ['busy']);
    assert.equal(p.seen.length, 0);
    finish();
    await running;
    assert.equal(looked.filter((m) => m === 'POST').length, 0);
    fs.rmSync(root, { recursive: true, force: true });
  });
