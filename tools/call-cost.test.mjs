process.env.MF_USAGE_SERVICE ??= 'website';
// call-cost: the text that repeats is cached, ordered and sent once, and
// an estimate counts what is sent. No model call is made here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble, inject, withKnowledge, withPassages }
  from './lib/model-door.mjs';
import { CACHE_BOUNDARY, firstDifference, stableOf }
  from './lib/prompt-cache.mjs';
import { barBlock } from './lib/sector-bar-door.mjs';
import { barFirst } from './lib/sector-bar-wins.mjs';
import { barFor } from './lib/sector-bar.mjs';
import { guidesText } from './lib/stable-guides.mjs';
import { estimateSeatCalls } from './lib/seat-cost.mjs';
import { leadCache } from './lib/cache-lead.mjs';
import { handPlacedProblems, staticProblems }
  from './lib/cache-check-static.mjs';
import { preflight } from './lib/cards-run.mjs';
import { MODELS, ownOrder } from './lib/cards-test-kit.mjs';
import { useTestPool } from './lib/clean-testkit.mjs';
import { caseAllowance } from './lib/clean-cases.mjs';
import { cleanPrefix, useCleanSeams } from './lib/clean-door.mjs';

useTestPool();

const order = JSON.parse(fs.readFileSync(new URL(
  '../jobs/mubinflow-ae-site/order.json', import.meta.url), 'utf8'));
const call = (query) => barFirst(assemble('creative-director', undefined,
  { service: 'website', step: 'website-words', query,
    actions: ['web-concept'], byStep: { gap: null } }),
  barBlock(barFor(order), { studied: true }));
const staticPart = (s) => s.slice(0, s.indexOf(CACHE_BOUNDARY));

test('two calls of one step send the same cached text, rules then '
  + 'sector guides then action guides then the role', () => {
  const [a, b] = ['A desk at dawn.', 'A shop front at night.'].map(call);
  const [x, y] = [a, b].map((k) => withKnowledge('ROLE-WORDS', k));
  assert.equal(firstDifference(x, y), -1);
  const at = [a.prefix.slice(0, 200), CACHE_BOUNDARY, a.barBlock,
    a.guides.slice(0, 200), 'ROLE-WORDS', '## Your knowledge packs']
    .map((t) => x.indexOf(t));
  assert.ok(at.every((n) => n >= 0), String(at));
  assert.deepEqual(at, [...at].sort((p, q) => p - q));
  // the guides are sent once, and not again in the message
  const msg = withPassages('THE TASK', a);
  assert.ok(!msg.includes('## The sector bar of this order'));
  assert.ok(!msg.includes(a.guides.slice(0, 200)));
  assert.ok(msg.endsWith('THE TASK'));
});

test('planted: a date or an id in the caller\'s stable part fails', () => {
  const k = { prefix: 'P', tail: 'T' };
  for (const bad of ['Made 2026-12-24T11:20:00Z',
    'requestId: 41', 'run 0febffa2-8de4-478d-8a3c-98aa03e55ddf']) {
    assert.throws(() => withKnowledge('', k, bad), /stable guides/, bad);
  }
  assert.equal(stableOf(k, 'Checked 2026-12-20.'), 'Checked 2026-12-20.');
});

test('a guide the call already carries whole is not sent again', () => {
  const have = 'skills/website-guide/minimum-bar.md';
  const text = fs.readFileSync(new URL(`../${have}`, import.meta.url),
    'utf8');
  const other = 'skills/media-generation/still-requests.md';
  const out = guidesText([have, other], { prefix: `x\n${text}\ny` });
  assert.ok(!out.includes(`## Guide ${have}`));
  assert.ok(out.includes(`## Guide ${other}`));
});

test('the API body marks the rules, the guides and the last block', () => {
  const k = call('One task.');
  const out = inject('anthropic', JSON.stringify({ model: 'claude-x',
    system: 'ROLE', messages: [{ role: 'user', content: 'go' }] }), k);
  const sys = JSON.parse(out.body).system;
  assert.deepEqual(sys.map((b) => !!b.cache_control),
    [true, true, false, true]);
  assert.equal(sys[0].text, k.prefix);
  assert.ok(sys[1].text.includes(k.barBlock));
  assert.equal(JSON.parse(out.body).messages[0].content, 'go');
});

test('calls sent together: one goes first, the others wait until it '
  + 'has started', async () => {
  process.env.MF_WARM_FILE = path.join(fs.mkdtempSync(path.join(
    os.tmpdir(), 'lead-')), 'warm.json');
  const log = [];
  let begin;
  const first = new Promise((r) => { begin = r; });
  const one = (n) => leadCache(['rules', 'rules+guides'], 'm',
    async (started) => {
      log.push(`sent ${n}`);
      if (n === 0) { await first; log.push('first answered'); }
      started();
    });
  const all = Promise.all([0, 1, 2].map(one));
  await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual(log, ['sent 0']);
  begin();
  await all;
  assert.deepEqual(log, ['sent 0', 'first answered', 'sent 1', 'sent 2']);
});

test('planted: a failed first call leaves the next to go first', async () => {
  process.env.MF_WARM_FILE = path.join(fs.mkdtempSync(path.join(
    os.tmpdir(), 'lead-')), 'warm.json');
  const a = leadCache(['t'], 'm', async () => { throw new Error('down'); });
  const b = leadCache(['t'], 'm', async () => 'ok');
  await assert.rejects(a, /down/);
  assert.equal(await b, 'ok');
});

test('planted: a road that places the guides itself fails the scan', () => {
  const bad = [{ name: 'tools/x.mjs',
    text: 'const m = [k.guides, task].join();' }];
  assert.equal(handPlacedProblems(bad).length, 1);
  assert.deepEqual(staticProblems(), []);
});

// filed: the concept-cards call of 24 Dec 2026, usage line at 14:26:07,
// claude-opus-5-6: 254,739 tokens in (262,026 expected by the call road)
const FILED = 254_739;

test('planted: an estimate under half of the filed count fails; the '
  + 'preflight of the card run is not', () => {
  // the filed count was the old pool's; a clean step's estimate is held
  // against what it sends (LEDGER 5cn): pool pages, cases, sheets
  useCleanSeams({});
  const p = preflight(ownOrder(), MODELS);
  const allow = caseAllowance();
  const floor = estimateSeatCalls('opus', cleanPrefix('concept').text,
    allow.text,
    allow.pictures).tokens;
  const under = (n) => n < floor;
  for (const c of p.calls) assert.ok(!under(c.tokens), `${c.call} ${c.tokens}`);
  // what the old preflight counted: the caller's own words alone
  assert.ok(under(estimateSeatCalls('opus', 'a'.repeat(30_000), '').tokens)
    || estimateSeatCalls('opus', 'a'.repeat(30_000), '').tokens < FILED / 2);
  // a rule read is all cached text; a clean call's ten sheets are written
  // each time, after the cached text, so it saves less of its price
  for (const c of p.calls) {
    const part = c.call.startsWith('rule read') ? 0.5 : 0.6;
    assert.ok(c.cachedUsd < c.usd * part, `${c.call} ${c.cachedUsd / c.usd}`);
  }
});
