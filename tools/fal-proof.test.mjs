import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parse, proof, spendText } from './fal-proof.mjs';

// A recorded seat: it writes the two lines a real plan call leaves in
// the job's usage file (pending, then answered with the pool). It makes
// no call and holds no key.
const POOL = { delivered: true, pool: { segments: [{ sha: 'a1' }] } };
const recorded = (root, job) => async (a) => {
  const dir = path.join(root, 'internal', job);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(a.out, 'a plan');
  const base = { job, step: a.step, provider: 'anthropic',
    model: 'claude-sonnet-5-5', basis: 'reported', callId: 'plan-1' };
  fs.appendFileSync(path.join(dir, 'usage.jsonl'), [
    { ...base, outcome: 'pending', costUsd: 'unknown' },
    { ...base, outcome: 'ok', costUsd: 0.0123, ...POOL }]
    .map((l) => JSON.stringify(l) + '\n').join(''));
};
const args = (root) => parse(['--job', 'INT-t', '--service', 'social',
  '--step', 'plan-t', '--task', 't.md', '--out',
  path.join(root, 'plan.md'), '--run', 'node x.mjs']);

test('the plan call comes first, its id reaches the render, both '
  + 'spend lines are filed', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fp-'));
  const seen = {};
  const run = async (a, env) => {
    seen.planId = env.MF_PLAN_ID; seen.service = env.MF_USAGE_SERVICE;
    seen.proxy = env.NODE_USE_ENV_PROXY;
    fs.appendFileSync(path.join(root, 'internal', 'INT-t', 'usage.jsonl'),
      JSON.stringify({ job: 'INT-t', step: 'render', provider: 'fal',
        model: 'google/nano-banana-3', basis: 'by table', callId: 'r-1',
        outcome: 'ok', costUsd: 0.2 }) + '\n');
  };
  const file = path.join(root, 'v.txt');
  const r = await proof({ ...args(root), file }, { root,
    seat: recorded(root, 'INT-t'), run });
  assert.equal(r.planId, 'plan-1');
  assert.deepEqual(seen, { planId: 'plan-1', service: 'social',
    proxy: '1' });
  assert.match(r.text, /plan-t anthropic .* USD 0\.0123 .*\[plan\]/);
  assert.match(r.text, /render fal .* USD 0\.2 /);
  assert.match(r.text, /total of the lines with a figure: USD 0\.2123/);
  assert.match(fs.readFileSync(file, 'utf8'), /\[plan\]/);
});

test('a plan call that did not carry the pool stops the proof before '
  + 'any render', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fp-'));
  const seat = async (a) => {
    await recorded(root, 'INT-t')(a);
    const f = path.join(root, 'internal', 'INT-t', 'usage.jsonl');
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8')
      .replace('"delivered":true', '"delivered":false'));
  };
  let ran = false;
  await assert.rejects(proof(args(root), { root, seat,
    run: async () => { ran = true; } }), /did not carry the pool/);
  assert.equal(ran, false);
});

test('arguments are required and the jobs root is named', async () => {
  assert.throws(() => parse(['--job', 'x']), /--service is required/);
  await assert.rejects(proof(args('/x'), { root: '' }),
    /MF_JOBS_ROOT/);
  assert.match(spendText('p', [{ callId: 'p', step: 's',
    provider: 'a', model: 'm', outcome: 'ok', costUsd: 'unknown',
    basis: 'b' }]), /1 line\(s\) without a figure/);
});
