// A released send that the provider then refuses: nothing more is sent by
// itself, and the piece keeps one row.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seed } from './lib/paid-kill-roads.mjs';
import { submits } from './lib/paid-kill-fal.mjs';
import { releasePaid } from './lib/paid-call.mjs';
import { paidDirFor } from './lib/paid-jobs.mjs';

const RUN = fileURLToPath(new URL('lib/paid-kill-run.mjs', import.meta.url));

const rows = (work) => fs.readdirSync(work, { recursive: true })
  .filter((f) => /(held|order)\.json$/.test(f)).flatMap((f) => {
    const file = path.join(work, f);
    const x = JSON.parse(fs.readFileSync(file, 'utf8'));
    return (Array.isArray(x) ? x : x.approvals ?? [])
      .filter((r) => r.kind === 'held')
      .map((r) => ({ ...r, dir: path.dirname(file) }));
  });

test('site-picture: released, then refused, sends nothing by itself', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'released-'));
  const work = path.join(root, 'work');
  seed(work);
  const run = (env = {}) => spawnSync(process.execPath,
    ['--import', 'tsx', RUN, 'site-picture', root, '0'],
    { encoding: 'utf8', env: { ...process.env, ...env } });
  const sends = () => submits(path.join(root, 'fal.log'));
  assert.equal(run({ DIE_ON_SUBMIT: '1' }).signal, 'SIGKILL');
  run();
  assert.equal(rows(work).length, 1);
  rows(work).forEach((r) => releasePaid(r.matter,
    paidDirFor(r.dir, path.join(work, 'paid-jobs'))));
  run({ REFUSE_SUBMIT: '1' });
  assert.equal(sends(), 2, 'the release lets one go');
  run({ REFUSE_SUBMIT: '1' });
  run();
  assert.equal(sends(), 2, 'sent with no release');
  assert.equal(rows(work).length, 1, JSON.stringify(rows(work)));
  fs.rmSync(root, { recursive: true, force: true });
});
