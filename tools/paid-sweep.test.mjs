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
