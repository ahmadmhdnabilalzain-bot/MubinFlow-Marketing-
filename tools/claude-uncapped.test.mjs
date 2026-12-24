process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// LEDGER 4ui: Claude runs with no money cap and no cost ceiling, ever;
// Google (Gemini) stays capped; spend is metered and a call over its
// expected cost is flagged. These fail if a Claude call path takes a
// ceiling again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  CLAUDE_UNCAPPED_DURING_BUILD, isUncapped,
} from './lib/claude-uncapped.mjs';
import { capProblem } from './lib/council-gate.mjs';
import {
  gatedCommand, heldUsd, readUsage, withUsage, writeCap, readFlags,
} from './lib/usage.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const rig = () => {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), 'uncapped-'));
  const dir = path.join(r, 'internal', 'INT-test');
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 1);
  return { r, dir, as: (fn) => withUsage({ job: 'INT-test', step: 's',
    role: 'copywriter', root: r }, fn) };
};
const claude = { provider: 'anthropic', model: 'claude-opus-5-6',
  estimateUsd: 5 };
const gemini = { provider: 'google', model: 'gemini-4-neon',
  estimateUsd: 0.4 };

test('the switch is on and names only Claude', () => {
  assert.equal(CLAUDE_UNCAPPED_DURING_BUILD, true);
  assert.equal(isUncapped('anthropic'), true);
  assert.equal(isUncapped('google'), false);
});

test('a Claude call past the job cap runs, and is still metered',
  async () => {
    const { dir, as } = rig();
    for (let i = 0; i < 3; i += 1) {
      await as(() => gatedCommand(claude, async () => ({ costUsd: 2 })));
    }
    assert.equal(readUsage(dir).length, 3);
    assert.equal(readUsage(dir)[2].costUsd, 2);
  });

test('a Claude call runs in a job that holds no cap at all', async () => {
  const { dir, as } = rig();
  fs.rmSync(path.join(dir, 'order-file'), { recursive: true });
  await as(() => gatedCommand(claude, async () => ({ costUsd: 1 })));
});

test('a Google call past the figure is flagged, Claude spend apart',
  async () => {
    const { dir, as } = rig();
    await as(() => gatedCommand(claude, async () => ({ costUsd: 9 })));
    assert.equal(heldUsd(readUsage(dir)), 0);
    await as(() => gatedCommand(gemini, async () => ({ costUsd: 0.7 })));
    assert.equal(readFlags(dir).length, 0);
    await as(() => gatedCommand(gemini, async () => ({ costUsd: 0.1 })));
    assert.match(readFlags(dir).at(-1).why, /figure is USD 1/);
  });

test('a council of Claude seats alone is not refused for a cap', () => {
  const none = { usd: 0, seats: [], unknown: [] };
  assert.deepEqual(capProblem(none, null, 50), []);
  const g = { usd: 3, unknown: [], slips: { asks: 0, usd: 0 },
    seats: [{ id: 'g', asks: { draft: 1 }, usd: 3 }] };
  assert.match(capProblem(g, 1)[0], /worst case of the run is USD 3/);
});

test('no Claude call path passes a cost ceiling', () => {
  // the council seat: no SDK budget, no cost stop
  const seat = read('packages/runner/src/council-member.ts');
  assert.doesNotMatch(seat, /maxBudgetUsd/);
  // the floor step: no maxCostUsd on a Claude call
  const floor = read(
    'packages/marketing/src/marketing/services/floor-guide.ts');
  assert.match(floor,
    /marketingUncapped\(q\.m\.vendor\) \? \{\}\s*: \{ maxCostUsd: usd \}/);
  // no SDK, runner, queue or reader code stops a run for its cost
  for (const f of ['packages/runner/src/sdk-session.ts',
    'packages/intake-reader/src/sdk-see.ts']) {
    assert.doesNotMatch(read(f), /maxBudgetUsd\s*:/, f);
  }
  const runner = read('packages/runner/src/runner.ts');
  assert.doesNotMatch(runner, /wouldPass|past the cost limit/);
  assert.doesNotMatch(read('packages/queue/src/metered-session.ts'),
    /fin\("max-cost"/);
  assert.doesNotMatch(read('tools/lib/seat-cost.mjs'),
    /seatCostProblem|seatCapUsd|callCapUsd/);
});
