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
import { metered } from './lib/make-host.mjs';
import { barFor } from './lib/sector-bar.mjs';
import { EventEmitter } from 'node:events';
import { claudeAsk } from './lib/claude-ask.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { useTestPool } from './lib/clean-testkit.mjs';

useTestPool();

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-gaps-'));
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const ORDER = { orderId: 'o-1', sector: 'software', signed: [] };
// the bar holds the steps the clean pool does not (LEDGER 5cn): words
const STEP = 'website-words';
const STUDIES = /The studies of the sector's sites, whole/;

/** One website call; `spec` adds to the command; returns what it saw. */
async function call(role, spec = {}, { wrap = true } = {}) {
  const seen = [];
  const run = () => withUsage({ job: 'INT-gap', root, role,
    step: spec.step ?? STEP, service: 'website' },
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
    /website-words.*carries no order file.*withOrderFile/);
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
    root, role: 'creative-director', step: STEP,
    service: 'website' }, () => gatedCommand({ provider: 'anthropic',
    estimateUsd: 0.1, model: 'claude-sonnet-5-6', barJudge: true,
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

test('the runner hands a sign-off to the gateway as a review',
  async () => {
    const points = barFor(ORDER).points;
    let sent = '';
    const inner = { run: async (r) => {
      sent = `${r.system}\n${r.first}`;
      r.emit({ kind: 'message', text: barAnswer({ bar: { points,
        judging: true } }) });
      return { costMicros: 1000, usage: { inputTokens: 1,
        outputTokens: 1 } };
    } };
    const spec = { jobNumber: 'INT-runner', service: 'website',
      agent: 'creative-director', artifact: 'website-concept',
      kind: 'sign-off', name: 'design' };
    await withSectorBar(() => ORDER, () => metered(inner, spec,
      { jobsRoot: root }).run({ system: 's', first: 'f',
      model: 'claude-opus-5-6', emit: () => {} }));
    assert.match(sent, /You judge/);
  });

test('the expected tokens and the estimate count the block', async () => {
  const chars = [];
  useSpawn(() => {
    const p = new EventEmitter();
    p.stdout = new EventEmitter();
    p.stderr = new EventEmitter();
    p.stdin = { end: (line) => {
      const sent = JSON.parse(line).message.content.at(-1).text;
      chars.push(sent.length);
      const lines = [...sent.matchAll(/^- ([a-z0-9-]+-\d+):/gm)]
        .map((m) => `${m[1]}: scripted answer`).join('\n');
      setImmediate(() => {
        p.stdout.emit('data', `${JSON.stringify({ type: 'result',
          result: `x\n<bar>\n${lines}\n</bar>`, total_cost_usd: 0,
          modelUsage: { 'claude-sonnet-5-6': {} } })}\n`);
        p.emit('close', 0);
      });
    } };
    return p;
  });
  // the same call without the bar (the brief's own) and with it
  const expected = async (job, extra) => {
    await withSectorBar(() => ORDER, () => withUsage({ job, root, ...extra,
      step: STEP, role: 'copywriter', service: 'website' },
    () => claudeAsk({ model: 'claude-sonnet-5-6', task: 'Write.' })));
    const file = path.join(root, `internal/${job}/usage.jsonl`);
    return JSON.parse(fs.readFileSync(file, 'utf8').trim().split('\n')
      .at(-1)).expectedTokensIn;
  };
  const plain = await expected('INT-plain', { preBrief: true });
  const barred = await expected('INT-cost', {});
  const added = (chars[1] - chars[0]) / 4;
  assert.ok(added > 0 && barred - plain >= added,
    `${plain} then ${barred}, message grew by ${added} tokens`);
});

test('a command-line caller names its order with MF_ORDER_FILE', async () => {
  const file = path.join(root, 'cli-order.json');
  fs.writeFileSync(file, JSON.stringify(ORDER));
  process.env.MF_ORDER_FILE = file;
  try {
    const { seen } = await call('copywriter', {}, { wrap: false });
    assert.match(seen[0].passageBlock, STUDIES);
  } finally { delete process.env.MF_ORDER_FILE; }
});

test('planted: a clean sign-off is judging and the cases must be beaten',
  async () => {
    let seen;
    const a = await withUsage({ job: 'INT-sign-clean', root,
      role: 'creative-director', step: 'website-design',
      service: 'website' }, () => gatedCommand({ provider: 'anthropic',
      estimateUsd: 0.1, model: 'claude-sonnet-5-6', barJudge: true,
      query: 'sign off the design' }, async (k) => { seen = k;
      return { costUsd: 0.01, text: `work${barAnswer(k, ['any'])}` }; }));
    assert.match(seen.guides, /You judge/);
    assert.equal(a.barAnswers['beats-cases'].yes, false);
    assert.ok(seen.images.length >= 6);
  });
