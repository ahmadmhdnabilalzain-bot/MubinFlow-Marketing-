// A flow names its step for every call in it, so a piece's maker and its
// reviewers read one rule prefix (LEDGER 4vc).
import test from 'node:test';
import assert from 'node:assert/strict';
import { actionContext } from './lib/actions.mjs';
import { assemble } from './lib/model-door.mjs';
import { inRuleStep } from './lib/rule-binding.mjs';
import { seniorSeam } from './lib/social-order-senior.mjs';
import { judgingDoors } from './lib/social-order-judge.mjs';

const prefix = (role) => assemble(role, undefined,
  { service: 'social-content' }).prefix;

test('each flow with a row names its step; its seats read one prefix', () => {
  for (const [flow, step] of [['website-concept', 'web-concept'],
    ['website-design', 'website-design'],
    ['social-design', 'social-design']]) {
    inRuleStep(flow, () => {
      assert.equal(actionContext().ruleStep, step);
      assert.equal(prefix('graphic-designer'), prefix('creative-director'));
      assert.equal(prefix('copywriter'), prefix('creative-director'));
    });
  }
  inRuleStep('website-build', () =>
    assert.equal(actionContext().ruleStep, undefined));
});

/** The step the seam named when it first worked on `piece`. */
async function named(run) {
  let step = 'not reached';
  const note = () => { step = actionContext().ruleStep; };
  await run(note);
  return step;
}

test('the senior review of a post is in the design step, a film is not',
  async () => {
    for (const [kind, want] of [['post', 'social-design'],
      ['reel', undefined]]) {
      assert.equal(await named(async (note) => {
        await seniorSeam({ briefOf: async () => ({}),
          written: () => ({ kind }), asWritten: async () => ({}),
          dir: () => '/none', jobOf: () => 'J-1',
          wishFaults: async () => { note(); return ['stop']; } })
          .senior('c', 'o', { id: 'p1' });
      }), want, kind);
    }
  });

test('the design of a post is in the design step', async () => {
  assert.equal(await named(async (note) => {
    const { designed } = judgingDoors({ dir: () => '/none', jobOf: () => 'J-1',
      talksOf: () => ({ save: () => {} }),
      sidecar: () => '/none/x', briefOf: async () => {
        note();
        throw new Error('stop');
      } });
    await assert.rejects(designed('c', 'o', { kind: 'post' }), /stop/);
  }), 'social-design');
});
