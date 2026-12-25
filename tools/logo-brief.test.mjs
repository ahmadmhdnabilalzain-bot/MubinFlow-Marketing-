// The logo brief with stand-in seats: what stops it, and that no model
// is called for the order until the client's own confirmation signs it.
import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/logo-tsx.mjs';
import { writeBrief } from './lib/logo-brief.mjs';
import { gateJob, signBrief } from './lib/logo-ports-order.mjs';

const AGENTS = JSON.parse(fs.readFileSync(new URL('../org/org.json',
  import.meta.url), 'utf8')).agents.map((a) => a.id);
const run = (o = {}) => writeBrief({ id: 'x:logo-brief', agents: AGENTS,
  facts: { name: 'Demo Bakery' }, write: async () => ({}),
  generate: async () => ({ content: 'A bakery.', held: o.held }),
  seat: async (q) => ({ verdict: o.verdict ?? 'approve',
    reasons: ['It states the facts of the intake.'],
    by: q.seat }) });

test('stops while review is held', async () => {
  assert.match((await run({ held: true })).message, /review held/);
});
test('the account manager passes it', async () => {
  assert.deepEqual(await run(),
    { ok: true, brief: 'A bakery.', reviewer: 'account-manager' });
});
test('a brief sent back is not signed', async () => {
  assert.equal((await run({ verdict: 'return' })).ok, false);
});

test('the first call of the order waits for the confirmation',
  async () => {
    const { gatedCommand, withUsage, writeOrderId } =
      await import('./lib/usage.mjs');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-brief-'));
    const job = gateJob('logo-l1');
    writeOrderId(dir, 'logo-l1');
    let ran = 0;
    // a stub stands for the model: nothing is sent or paid
    const call = () => withUsage({ job, dir, root: dir, step: 'logo-routes',
      role: 'logo-designer', service: 'logo-and-identity',
      actions: ['logo-mark'] }, () => gatedCommand({ provider: 'anthropic',
      model: 'claude-sonnet-5-6', actions: ['logo-mark'], query: 'x',
      askStep: 'draft', estimateUsd: 0.01 }, async () => { ran++;
      return { text: '', costUsd: 0 }; }));
    await assert.rejects(call(), /no client brief/);
    assert.equal(ran, 0);
    signBrief(dir, 'logo-l1', { text: 'A bakery.', by: 'account-manager',
      name: 'Demo Bakery', said: 'yes', date: '2026-12-24' });
    await call();
    assert.equal(ran, 1);
  });
