// A piece belongs to an order, so its paid record is in the order's own
// folder: not where the environment or the start folder would put it. A
// row names the piece that waits. Nothing here reaches the network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/gate-testkit.mjs';
import { paidCall, releasePaid } from './lib/paid-call.mjs';
import { paidDirFor } from './lib/paid-jobs.mjs';
import { sweepPaid } from './lib/paid-sweep.mjs';
import { atPlace } from './lib/paid-place.mjs';
import { jobDir, withUsage } from './lib/usage.mjs';

const RUN = new URL('./lib/paid-folder-run.mjs', import.meta.url).pathname;
const JOB = 'INT-folder';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'paid-folder-'));

function order() {
  const root = tmp();
  const dir = jobDir(root, JOB);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'order.json'),
    JSON.stringify({ jobNumber: JOB, approvals: [] }));
  const rows = () => JSON.parse(fs.readFileSync(
    path.join(dir, 'order.json'), 'utf8')).approvals;
  return { root, dir, rows };
}

test('one order, three environments, two start folders: one send', () => {
  const o = order();
  const log = path.join(o.root, 'sent.log');
  for (const env of [{ MF_JOBS_ROOT: o.root },
    { MARKETING_PAID_JOBS: tmp() }, {}]) {
    for (const cwd of [tmp(), process.cwd()]) {
      const got = spawnSync(process.execPath, [RUN, o.root,
        env.MARKETING_PAID_JOBS ?? tmp(), log], { cwd, encoding: 'utf8',
        env: { PATH: process.env.PATH, HOME: os.homedir(), ...env } });
      assert.equal(got.stdout, 'done', got.stderr);
    }
  }
  assert.equal(fs.readFileSync(log, 'utf8'), 'sent\n');
});

const lost = (o, place) => withUsage({ job: JOB, root: o.root },
  () => atPlace(place, () => paidCall({ jobs: tmp(), key: place.at(-1)
    .charCodeAt(0).toString(16), piece: place, kind: 'json',
  how: { by: 'json', kind: 'json' }, look: async () => ({}),
  send: async () => ({ state: 'refused', why: 'no', no: { ok: false,
    code: 'render-refused', message: 'no' } }) })));

test('each waiting picture has its own row, named; the same one again '
  + 'adds none', async () => {
  const o = order();
  await lost(o, 'card a');
  await lost(o, 'card b');
  await lost(o, 'card a');
  assert.equal(o.rows().length, 2);
  assert.match(o.rows()[0].why, /waiting: card a/);
  assert.match(o.rows()[1].why, /waiting: card b/);
});

test('the sweep and the release find the order\'s own folder', async () => {
  const o = order();
  await lost(o, 'card c');
  const dir = paidDirFor(o.dir, tmp());
  assert.equal(dir, path.join(o.dir, '.paid-jobs'));
  releasePaid('paid:63', dir);
  assert.ok(JSON.parse(fs.readFileSync(path.join(dir, '63.json'))).released);
  fs.writeFileSync(path.join(dir, 'ab.json'), JSON.stringify({ unknown: true,
    piece: 'card d', home: { dir: o.dir, job: JOB },
    how: { by: 'json', kind: 'json' } }));
  const took = await sweepPaid({ dir: tmp(), root: o.root });
  assert.deepEqual(took.map((t) => [t.key, t.state]), [['ab', 'lost']]);
  assert.ok(o.rows().some((r) => /waiting: card d/.test(r.why)));
});
