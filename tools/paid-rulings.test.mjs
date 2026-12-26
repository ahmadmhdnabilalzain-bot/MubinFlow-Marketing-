// What each kind of failure does to a paid make, the same on every road,
// and what a person's release then buys. Real processes, a fake provider,
// a moved clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { releaseRow } from './lib/talk-release.mjs';
import { PIECE, seed } from './lib/paid-kill-roads.mjs';
import { submits } from './lib/paid-kill-fal.mjs';

const RUN = new URL('./lib/paid-reader-run.mjs', import.meta.url).pathname;
const SYNC = ['speech', 'music'];

const run = (road, root, MODE = 'ok', HOURS = 0) => new Promise((done) => {
  const p = spawn(process.execPath, ['--import', 'tsx', RUN, road, root],
    { env: { ...process.env, MODE, HOURS: String(HOURS) } });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('close', () => {
    const line = out.split('\n').find((l) => l.startsWith('@@'));
    done(line ? JSON.parse(line.slice(2))
      : { ok: false, why: out.slice(-300) });
  });
});
const fresh = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-rules-'));
  seed(path.join(root, 'work'));
  return root;
};
const sent = (root) => submits(path.join(root, 'fal.log'));
const rows = (root) => fs.readdirSync(path.join(root, 'work'),
  { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && /^(held|order)\.json$/.test(e.name))
  .flatMap((e) => {
    const file = path.join(e.parentPath, e.name);
    const x = JSON.parse(fs.readFileSync(file));
    return (Array.isArray(x) ? x : x.approvals ?? [])
      .filter((r) => r.kind === 'held').map((r) => ({ ...r, file }));
  });

/** A person's release of every row, as the host gives it. */
async function release(root) {
  Object.assign(process.env, {
    MF_JOBS_ROOT: path.join(root, 'work', 'jobs'),
    MARKETING_PAID_JOBS: path.join(root, 'work', 'paid-jobs') });
  for (const row of rows(root)) {
    await releaseRow(path.join(path.dirname(row.file), 'order.json'),
      row.order, { matter: row.matter, words: 'Send it again.',
        by: 'account-manager' });
  }
}

/** Runs `road` in `mode` at each hour; the runs' answers. */
async function hours(road, root, mode, list) {
  const out = [];
  for (const h of list) out.push(await run(road, root, mode, h));
  return out;
}

for (const road of Object.keys(PIECE)) {
  // two paid makes: the 3D picture and mesh; the logo's two candidates
  const PAID = ['model3d', 'logo'].includes(road) ? 2 : 1;
  test(`${road}: nothing was sent: tried again, one row that closes`,
    async () => {
      const root = fresh();
      await hours(road, root, 'conn', [0, 0.2, 1.2, 7]);
      assert.equal(sent(root), 0);
      assert.equal(rows(root).length, 1);
      const last = await run(road, root, 'ok', 30);
      assert.equal(last.ok, true, last.why);
      assert.equal(sent(root), PAID);
      assert.deepEqual(rows(root), []);
    });

  test(`${road}: refused: held at once in the provider's words; a release `
    + 'sends exactly one more', async () => {
    const root = fresh();
    await hours(road, root, 'reject', [0, 0.2, 7]);
    assert.equal(sent(root), 0);
    assert.equal(rows(root).length, 1);
    assert.match(rows(root)[0].why, /bad input/);
    assert.equal((await run(road, root, 'ok', 30)).ok, false);
    await release(root);
    const last = await run(road, root, 'ok', 31);
    assert.equal(last.ok, true, last.why);
    assert.equal(sent(root), PAID);
    assert.deepEqual(rows(root), []);
  });

  if (!SYNC.includes(road)) {
    test(`${road}: failed: two sends, then held on one row; a release `
      + 'sends exactly one more', async () => {
      const root = fresh();
      await hours(road, root, 'failed', [0, 0.2, 1.2, 7, 30, 60]);
      assert.equal(sent(root), 2);
      assert.equal(rows(root).length, 1);
      await release(root);
      await hours(road, root, 'failed', [61, 62]);
      assert.equal(sent(root), 3);
      assert.equal(rows(root).length, 1);
      await release(root);
      const last = await run(road, root, 'ok', 63);
      assert.equal(last.ok, true, last.why);
      assert.deepEqual(rows(root), []);
    });
  }

  test(`${road}: lost: a release sends exactly one more`, async () => {
    const root = fresh();
    await hours(road, root, '500', [0, 0.2, 7]);
    assert.equal(sent(root), 1);
    assert.equal(rows(root).length, 1);
    await release(root);
    const last = await run(road, root, 'ok', 30);
    assert.equal(last.ok, true, last.why);
    assert.equal(sent(root), 1 + PAID);
  });
}

test('a job is let go only after its piece is filed', () => {
  for (const f of ['logo-symbol-ports', 'people-render']) {
    const code = fs.readFileSync(
      new URL(`./lib/${f}.mjs`, import.meta.url), 'utf8');
    assert.doesNotMatch(code, /keptThenLetGo\(|\.stored\?\.\(\)/, f);
  }
});
