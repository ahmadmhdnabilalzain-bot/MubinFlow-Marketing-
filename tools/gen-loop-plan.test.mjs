// A prompt with a banned word is put right by its writer, not the end of
// the paid work before it (22 December); naming a ban is not breaking it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fitPlan } from './lib/gen-loop-plan.mjs';
import { openGate, premake } from './lib/pre-make.mjs';

const job = { kind: 'picture', madeBy: 'gateway', task: 'The task.',
  premakeConfig: openGate() };
const rules = (prompt) => premake({ ...job, prompt },
  { config: job.premakeConfig }).map((r) => r.rule);

test('a prompt that keeps neon out holds the rule', () => {
  assert.deepEqual(rules('A silk length on stone. No text, no neon, no '
    + 'pure black.'), []);
  assert.deepEqual(rules('A stone table without neon or stock photos.'),
    []);
  assert.deepEqual(rules('A neon sign over a street.'), ['neon']);
  assert.deepEqual(rules('No people but neon light everywhere.'),
    ['neon']);
  assert.deepEqual(rules('No people. A neon street.'), ['neon']);
});

test('a refused prompt goes back with the rule in words', async () => {
  const asked = [];
  const out = await fitPlan(job, 'A neon sign.', [], async (task) => {
    asked.push(task);
    return 'A brass sign in low sun.';
  });
  assert.equal(out, 'A brass sign in low sun.');
  assert.equal(asked.length, 1);
  assert.match(asked[0], /a neon look is banned/);
});

test('the art direction\'s own check is repaired the same way',
  async () => {
    const planCheck = (p) => (/silk/.test(p) ? [] : ['the silk is lost']);
    const out = await fitPlan({ ...job, planCheck }, 'A table.', [],
      async () => 'A silk length on a table.');
    assert.match(out, /silk/);
  });

test('still broken after two repairs, it is refused before a render',
  async () => {
    let n = 0;
    await assert.rejects(fitPlan(job, 'Neon.', [], async () => {
      n += 1;
      return 'Neon again.';
    }), /neon look is banned/);
    assert.equal(n, 2);
  });

test('a pause is no fault of the words: no writer is asked', async () => {
  const paused = { ...job, premakeConfig: { ...openGate(),
    visualMaking: { paused: true } } };
  await assert.rejects(fitPlan(paused, 'Neon.', [], () => {
    throw new Error('asked');
  }), /paused/);
});
