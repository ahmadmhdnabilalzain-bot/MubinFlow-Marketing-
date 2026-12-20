process.env.MF_USAGE_SERVICE ??= 'website';
// LEDGER 4nd: until the build is finished Claude runs with no money cap
// and no cost ceiling; Google (Gemini) stays capped; spend is still
// metered. These fail if a Claude call path takes a ceiling again.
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
  gatedCommand, heldUsd, readUsage, withUsage, writeCap,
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
const claude = { provider: 'anthropic', model: 'claude-opus-5-5',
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

test('a Google call is still refused past the cap, Claude spend apart',
  async () => {
    const { dir, as } = rig();
    await as(() => gatedCommand(claude, async () => ({ costUsd: 9 })));
    assert.equal(heldUsd(readUsage(dir)), 0);
    await as(() => gatedCommand(gemini, async () => ({ costUsd: 0.7 })));
    await assert.rejects(as(() => gatedCommand(gemini,
      async () => ({ costUsd: 0.1 }))), /cap is USD 1/);
  });

test('a council of Claude seats alone is not refused for a cap', () => {
  const none = { usd: 0, seats: [], unknown: [] };
  assert.deepEqual(capProblem(none, null, 50), []);
  const g = { usd: 3, unknown: [], slips: { asks: 0, usd: 0 },
    seats: [{ id: 'g', asks: { draft: 1 }, usd: 3 }] };
  assert.match(capProblem(g, 1)[0], /worst case of the run is USD 3/);
});

test('no Claude call path passes a cost ceiling', () => {
  // the council seat: the runner's limit and the SDK's budget
  const seat = read('packages/runner/src/council-member.ts');
  assert.match(seat,
    /CLAUDE_UNCAPPED_DURING_BUILD\s*\?\s*\{\}\s*:\s*\{\s*maxBudgetUsd/);
  assert.match(seat, /maxCostMicros: askLimitMicros\(/);
  assert.doesNotMatch(seat, /maxCostMicros: Math\.round/);
  // the floor step: no maxCostUsd on a Claude call
  const floor = read(
    'packages/marketing/src/marketing/services/floor-guide.ts');
  assert.match(floor,
    /marketingUncapped\(q\.m\.vendor\) \? \{\}\s*: \{ maxCostUsd: usd \}/);
  // the SDK is given a budget only when a limit is set
  const sdk = read('packages/runner/src/sdk-session.ts');
  assert.match(sdk, /Number\.isFinite\(r\.limits\.maxCostMicros\)/);
});
