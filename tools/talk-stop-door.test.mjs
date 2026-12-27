// A declared stop is looked at by the usage gate itself, which every paid
// call passes, model calls too: the real seat and repair agents, with only
// the model session replaced, buy nothing after it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
const { STOPPED, withStopLook } = await import('./lib/stop-look.mjs');
const { withUsage } = await import('./lib/usage.mjs');
const { injectGate, openGate } = await import('./lib/pre-make.mjs');
const { doorSession } = await import(
  '../packages/runner/src/door-session.ts');
const { runnerSocialAgents } = await import(
  '../packages/runner/src/social-agents.ts');
injectGate(openGate());

const root = path.resolve(import.meta.dirname, '..');
const POST = { kind: 'post', day: '2026-12-28', platform: 'instagram',
  caption: { en: 'Fresh.', ar: 'طازج.' }, picture: 'A loaf on a table',
  seat: 'copywriter' };
const BRIEF = { business: 'Demo Bakery', languages: ['en', 'ar'] };
const EYES = [{ path: path.join(root, 'tools/fixtures/seat-eye.png'),
  mediaType: 'image/png' }];

function agents(bought) {
  const inner = { run: async (r) => {
    bought.push(r.tools.at(-1).name);
    await r.dispatch(r.tools.at(-1).name, r.tools.at(-1).name === 'verdict'
      ? { verdict: 'approve', reasons: [], face: false } : POST);
    return { reason: 'end', costMicros: 1000, turns: 1, usage: {} };
  } };
  return runnerSocialAgents({ root, session: doorSession(inner,
    { estimateUsd: 0.01 }), limits: { maxSeconds: 30, maxTurns: 4,
    maxCostMicros: 100000 } });
}

for (const after of [0, 1, 2, 3]) {
  test(`stop said after ${after} paid steps: no further one`, async () => {
    const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'stop-'));
    const bought = [];
    const a = agents(bought);
    const steps = [
      () => a.seat(BRIEF, POST, 'creative-director', undefined, EYES),
      () => a.repair(BRIEF, POST, ['warmer']),
      () => a.seat(BRIEF, POST, 'creative-director', undefined, EYES)];
    const said = [];
    await withStopLook(async () => bought.length >= after, () => withUsage(
      { job: 'INT-stop', root: jobs, step: 'social-design',
        role: 'creative-director', service: 'social-content' }, async () => {
        for (const step of steps) {
          await step().catch((e) => said.push(e.message));
        }
      }));
    assert.equal(bought.length, Math.min(after, 3), said.join(' | '));
    // every step past the stop says so, and there are that many
    assert.equal(said.length, steps.length - Math.min(after, 3));
    assert.ok(said.every((m) => m.includes(STOPPED)), said.join(' | '));
  });
}
