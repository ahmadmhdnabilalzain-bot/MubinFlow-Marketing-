// The order's council step: its run's answers are filed beside the order,
// so a run that comes back buys nothing again, and a held council reaches
// the job as a hold, never as a refusal.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { floorMaker } from './lib/floor-preflight.mjs';
import { councilExit, stepArgv, stepResult }
  from './lib/website-order-step.mjs';

test('the council step files its answers beside the order', () => {
  assert.deepEqual(stepArgv('council-record', '/o/j1.json', 'C-1'),
    ['council', '/o/j1.json', '--run-dir', '/o/j1.json.council']);
  assert.deepEqual(stepArgv('website-concept', '/o/j1.json', 'C-1'),
    ['make', '/o/j1.json', 'website-concept', '--job-number', 'C-1']);
  assert.equal(stepArgv('no-such-step', '/o/j1.json', 'C-1'), undefined);
});

test('a held council is a hold to the job, not a failure', () => {
  assert.equal(stepResult('council-record', 75).code, 'technical');
  assert.equal(stepResult('council-record', 76).code, 'held');
  assert.equal(stepResult('council-record', 1).code, 'failed');
  assert.deepEqual(stepResult('council-record', 0), { ok: true });
});

test('a held council exits with the code of its hold', () => {
  assert.equal(councilExit({ heldFor: 'technical' }), 75);
  assert.equal(councilExit({ heldFor: 'seat' }), 76);
  assert.equal(councilExit({ status: 'refused' }), 1);
});

test('a held floor study reaches the job as its hold, words whole',
  async () => {
    const long = 'x'.repeat(900);
    for (const [exit, code] of [[75, 'technical'], [76, 'held']]) {
      const made = await floorMaker({ live: true, run: async (args) =>
        (args.includes('--preflight')
          ? { code: 0, out: 'worst case USD 1.00 in all\nPREFLIGHT passed' }
          : { code: exit, out: `ALARM\nHELD (${code}): ${long}` }) })(
        { jobNumber: 'C-0001-J001' });
      assert.equal(made.code, code);
      assert.ok(made.message.includes(long), 'the finding is not cut');
    }
  });
