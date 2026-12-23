// The door of the sector bar (LEDGER 5af): a website call of an order is
// refused without its row and studied guides, a paid picture before the
// concept passed, and an answer that leaves a point unsaid. Scripted
// seats through the real gateway.
import './lib/gate-testkit.mjs';
import { barAnswer, standInRoot } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { useBarRoot } from './lib/sector-bar.mjs';
import { barHttp, takeBar, withSectorBar } from './lib/sector-bar-door.mjs';
import { gatedCommand, withUsage } from './lib/usage.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-door-'));
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const ORDER = { orderId: 'o-1', sector: 'software', signed: [] };

/** One website call through the gateway; `answer(k)` scripts the seat. */
const call = (order, answer, seen = []) => withSectorBar(() => order,
  () => withUsage({ job: 'INT-bar', step: 'website-concept', root,
    role: 'creative-director', service: 'website' }, () => gatedCommand(
    { provider: 'anthropic', model: 'claude-sonnet-5-6', estimateUsd: 0.1,
      query: 'write the concept' }, async (k) => {
      seen.push(k);
      return { costUsd: 0.01, text: answer(k) };
    })));
const fine = (k) => `the work${barAnswer(k)}`;
const lines = () => fs.readFileSync(path.join(root, 'internal/INT-bar',
  'usage.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));

test('the call carries both guides and files the points it met',
  async () => {
    const seen = [];
    const a = await call(ORDER, fine, seen);
    assert.equal(a.text, 'the work');
    assert.match(seen[0].guides, /any-site\.md/);
    assert.match(seen[0].guides, /tech-ai-saas\.md/);
    assert.match(seen[0].guides, /- any-1:/);
    const door = lines().at(-1);
    assert.deepEqual(door.bar.points, ['any-1', 'any-2',
      'tech-ai-saas-1', 'tech-ai-saas-2']);
    assert.doesNotMatch(JSON.stringify(door.bar), /the work answers/);
    assert.ok(fs.existsSync(path.join(root, 'internal/INT-bar/order-file',
      'sector-bar.jsonl')));
  });

test('planted: no order, no sector or no studied guide is refused unsent',
  async () => {
    let asked = 0;
    const no = () => { asked += 1; return 'x'; };
    await assert.rejects(call(null, no), /carries no order/);
    await assert.rejects(call({ orderId: 'o-2' }, no), /no sector/);
    const undo = useBarRoot(standInRoot((d, dir) => fs.rmSync(path.join(
      dir, 'skills/taste/library/sector-bars/any-site.md'))));
    await assert.rejects(call(ORDER, no), /any-site\.md is missing/);
    undo();
    assert.equal(asked, 0);
  });

test('planted: an answer leaving a point unsaid is asked once more, then '
  + 'refused', async () => {
  let asked = 0;
  await assert.rejects(call(ORDER, (k) => { asked += 1;
    return `x\n<bar>\nany-1: the headline says it\n</bar>`; }),
  /does not say how it meets: any-2/);
  assert.equal(asked, 2);
  assert.equal(lines().at(-1).outcome === 'ok', false);
});

test('planted: no paid picture before the concept passed', () => {
  const c = { service: 'website', step: 'website-visuals' };
  const run = (order, step) => withSectorBar(() => order,
    () => barHttp({ ...c, ...step }, 'fal'));
  assert.throws(() => run(ORDER), /before the concept has passed/);
  run({ ...ORDER, signed: ['website-concept'] });
  run(ORDER, { step: 'card-preview' });
});

test('a call of no order needs no bar; the block is taken off', () => {
  assert.equal(barHttp({ service: 'website', step: 'x' }, 'fal'),
    undefined);
  const a = { text: 'body\n<bar>\nany-1: said plainly here\n</bar>' };
  assert.deepEqual(takeBar(a), { 'any-1': 'said plainly here' });
  assert.equal(a.text, 'body');
});
