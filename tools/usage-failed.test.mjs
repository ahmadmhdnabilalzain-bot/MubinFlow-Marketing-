// A paid call that failed is booked with its cost and its reason, a
// lost body included; a job that ended later is told on its own line.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  bookEnd, gatedFetch, readUsage, spentUsd, withUsage, writeCap,
} from './lib/usage.mjs';
import { paidJobsDir } from './lib/paid-jobs.mjs';
import { readSpend } from './lib/spend.mjs';
import { AUDIT_OPEN } from './lib/audit-hold.mjs';
import { config } from './lib/pre-make.mjs';
// the audit hold (5cm) opened in code: a stand-in is paid
const OPEN = { ...config(), [AUDIT_OPEN]: true };

const URL_ = 'https://api.runpod.ai/v2/e/run';
const post = { method: 'POST',
  body: JSON.stringify({ policy: { executionTimeout: 10_000 } }) };

async function call(answer) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'usage-failed-'));
  writeCap(dir, 100);
  const real = globalThis.fetch;
  globalThis.fetch = answer;
  const as = (fn) => withUsage({ job: 'INT-failed', step: 'render', dir,
    premake: OPEN },
    fn);
  try {
    await as(() => gatedFetch(URL_, post)).catch(() => undefined);
  } finally {
    globalThis.fetch = real;
  }
  return { dir, as, line: () => readUsage(dir)[0] };
}

test('an error answer is booked with its reason', async () => {
  const c = await call(async () => new Response('no workers',
    { status: 500 }));
  assert.equal(c.line().outcome, 'error');
  assert.match(c.line().reason, /HTTP 500 no workers/);
  assert.equal(c.line().costUsd, c.line().estimateUsd);
});

test('an answer that breaks off closes its line', async () => {
  const c = await call(async () => new Response(new ReadableStream({
    pull(s) { s.error(new Error('socket hang up')); } })));
  assert.equal(c.line().outcome, 'unknown');
  assert.match(c.line().reason, /hang up/);
  assert.ok(c.line().costUsd > 0);
});

test('a job that failed later replaces its line, once', async () => {
  const c = await call(async () => new Response('{"id":"j9"}',
    { headers: { 'content-type': 'application/json' } }));
  c.as(() => bookEnd('j9', { ok: false, costUsd: 0.002,
    reason: 'out of memory' }));
  const lines = readUsage(c.dir);
  assert.equal(lines.length, 1);
  assert.equal(lines[0].outcome, 'error');
  assert.equal(lines[0].reason, 'out of memory');
  assert.equal(spentUsd(lines), 0.002);
});

test('the spend ledger follows the correction, one line a call', async () => {
  const c = await call(async () => new Response('{"id":"j-spend"}',
    { headers: { 'content-type': 'application/json' } }));
  c.as(() => bookEnd('j-spend', { ok: false, costUsd: 0.001 }));
  const id = c.line().callId;
  const mine = readSpend().filter((l) => l.callId === id
    && l.outcome !== 'pending');
  assert.deepEqual(mine.map((l) => l.costUsd), [0.001]);
});

test('open paid jobs are kept where a server keeps its jobs', () => {
  assert.equal(paidJobsDir({ MARKETING_PAID_JOBS: '/disk/p',
    MF_JOBS_ROOT: '/disk/jobs' }), '/disk/p');
  assert.equal(paidJobsDir({ MF_JOBS_ROOT: '/disk/jobs' }),
    path.join('/disk/jobs', '.paid-jobs'));
  assert.ok(paidJobsDir({}).startsWith(os.homedir()));
});
