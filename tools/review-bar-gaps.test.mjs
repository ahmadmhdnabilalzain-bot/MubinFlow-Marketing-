// The lead's review of the sector bar (w-review-studies): every seat of
// a website idea gets the studies, no website call passes without its
// order, and a runner's sign-off is judging. Scripted seats through the
// real gateway.
import './lib/gate-testkit.mjs';
import { barAnswer } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { barHttp, withOrderFile, withSectorBar }
  from './lib/sector-bar-door.mjs';
import { gatedCommand, withUsage } from './lib/usage.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-gaps-'));
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const ORDER = { orderId: 'o-1', sector: 'software', signed: [] };
const STUDIES = /The studies of the sector's sites, whole/;

/** One website call; `spec` adds to the command; returns what it saw. */
async function call(role, spec = {}, { wrap = true } = {}) {
  const seen = [];
  const run = () => withUsage({ job: 'INT-gap', root, role,
    step: spec.step ?? 'website-concept', service: 'website' },
  () => gatedCommand({ provider: 'anthropic', estimateUsd: 0.1,
    model: 'claude-sonnet-5-6', query: 'the concept', ...spec },
  async (k) => {
    seen.push(k);
    return { costUsd: 0.01, text: `work${barAnswer(k, spec.no)}` };
  }));
  const a = await (wrap ? withSectorBar(() => ORDER, run) : run());
  return { a, seen };
}

test('every seat of a website idea gets the studies, judges too',
  async () => {
    for (const [role, spec] of [['marketing-strategist', {}],
      ['copywriter', {}], ['quality-reviewer', { askStep: 'review' }],
      ['creative-director', { step: 'sign-off' }],
      ['creative-director', { askStep: 'rank' }]]) {
      const { seen } = await call(role, spec);
      assert.match(seen[0].passageBlock, STUDIES, `${role} ${
        spec.askStep ?? spec.step ?? ''}`);
    }
  });

test('the account manager gets the guides only and owes no point lines',
  async () => {
    const { seen } = await call('account-manager', { step: 'concept-chat' });
    assert.equal(seen.length, 1);
    assert.match(seen[0].passageBlock, /## The sector bar of this order/);
    assert.doesNotMatch(seen[0].passageBlock, STUDIES);
    assert.doesNotMatch(seen[0].passageBlock, /<bar>/);
  });

test('planted: no order file fails and says what is missing', async () => {
  await assert.rejects(call('creative-director', {}, { wrap: false }),
    /website-concept.*carries no order file.*withOrderFile/);
  const gone = path.join(root, 'none', 'order.json');
  await assert.rejects(withOrderFile(gone,
    () => call('creative-director', {}, { wrap: false })),
  /order file .*none.*cannot be read/);
  for (const p of ['fal', 'anthropic', 'google', 'elevenlabs']) {
    assert.throws(() => barHttp({ service: 'website' }, p),
      /carries no order file/);
  }
  barHttp({ service: 'website' }, 'runpod'); // a machine, not a model
  barHttp({ service: 'website', preBrief: true }, 'fal');
});

test('an agent sign-off is judging and its no is recorded', async () => {
  const seen = [];
  await withSectorBar(() => ORDER, () => withUsage({ job: 'INT-sign',
    root, role: 'creative-director', step: 'website-design',
    service: 'website' }, () => gatedCommand({ provider: 'anthropic',
    estimateUsd: 0.1, model: 'claude-sonnet-5-6', stepKind: 'review',
    query: 'sign off the design' }, async (k) => {
    seen.push(k);
    const said = barAnswer(k, ['any-2']).replace(/<\/?bar>/g, '').trim();
    return { costUsd: 0.01, barSaid: said, answer: {} };
  })));
  assert.match(seen[0].passageBlock, /You judge/);
  const lines = fs.readFileSync(path.join(root, 'internal/INT-sign',
    'usage.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.deepEqual(lines.at(-1).bar.no, ['any-2']);
});

test('the runner hands a sign-off to the gateway as a review', () => {
  const src = fs.readFileSync(new URL('./lib/make-host.mjs',
    import.meta.url), 'utf8');
  assert.match(src, /stepKind: \['sign-off', 'review'\]\.includes/);
});
