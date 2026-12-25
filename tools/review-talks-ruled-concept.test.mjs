// concept-judge: a ruling against the document sends its maker back once,
// with the ruling; the same document again is not acted and stops the step.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { good, keptOf, make, prepare, versioned }
  from './lib/concept-flow-kit.mjs';
import { scriptedAsk } from './lib/concept-testkit.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { inOrder, session } from './lib/make-testkit.mjs';

const ORDER = 'tell it as five stories';

/** The five are never unlike enough for the distinctness judge. */
function seats() {
  const base = scriptedAsk(['approved']);
  return async (a) => {
    const words = a.task.startsWith(TALK_FORM.rule) ? ruled(ORDER, false)
      : a.task.startsWith(TALK_FORM.have) ? had('I have it.')
        : a.system.startsWith('You judge whether two')
          ? '{"difference": 2, "reason": "one story twice"}' : null;
    return words ? { text: words, model: a.model, costUsd: 0, units: {} }
      : base.ask(a);
  };
}

test('the ruled maker runs once more, told the ruling', async () => {
  const keys = ['MAKE_TEST_UNCHECKED', 'NODE_TEST_CONTEXT'];
  const saved = keys.map((k) => process.env[k]);
  keys.forEach((k) => { process.env[k] ||= '1'; });
  try {
    const w = await prepare('ruled-concept');
    const one = versioned(good(w, await keptOf()));
    const given = [];
    const maker = () => session(async (r) => {
      given.push(JSON.stringify(r));
      const doc = one();
      await r.dispatch('artifact_check', doc);
      await r.dispatch('artifact_submit', doc);
      r.emit({ kind: 'message', text: 'Submitted for review.' });
    });
    const out = await make(w, {}, inOrder(...[1, 2, 3, 4, 5].map(maker)),
      seats());
    const talks = JSON.parse(fs.readFileSync(path.join(w.dir, 'docs',
      'website-concept-talks.json'), 'utf8'));
    const up = talks.find((t) => t.turns.some((x) => x.kind === 'ruling'));
    assert.equal(given.length, 5, out.out);
    assert.ok(given[4].includes(ORDER), 'the fifth run has the ruling');
    assert.ok(!given.slice(0, 4).some((g) => g.includes(ORDER)));
    // the stand-in submits the same document again: no act
    assert.equal(up.acted, undefined);
    assert.equal(out.code, 1, out.out);
    assert.match(out.out, /REFUSED make-ruled-out/);
  } finally {
    keys.forEach((k, i) => {
      if (saved[i] === undefined) delete process.env[k];
      else process.env[k] = saved[i];
    });
  }
});
