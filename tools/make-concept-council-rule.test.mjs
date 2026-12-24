// 4xl lead's fix: the one gate revision restates the council-fields rule.
// A revision that rewrites a council field without listing it in
// `corrections` is refused; the revising maker is handed the rule.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inOrder, read, session } from './lib/make-testkit.mjs';
import { scriptedAsk } from './lib/concept-testkit.mjs';
import { COUNCIL_RULE } from './lib/make-concept-run.mjs';
import {
  good, keptOf, make, prepare,
} from './lib/concept-flow-kit.mjs';
import { useTestPool } from './lib/clean-testkit.mjs';

useTestPool();

// These tests stand in a maker that submits faults unchecked, to prove the
// host's own gates still judge it (am-40: a real one checks first).
process.env.MAKE_TEST_UNCHECKED = '1';

const rewrite = (b) => {
  b.landingConcepts[2].lookAndFeel = 'A look the council never wrote.';
  return b;
};
const spy = (seen, input) => session(async (r) => {
  seen.push(`${r.system}\n${r.first}`);
  const sent = input();
  await r.dispatch('artifact_check', sent);
  await r.dispatch('artifact_submit', sent);
  r.emit({ kind: 'message', text: 'Submitted for review.' });
});
const versioned = (w, kept, plan) => {
  let v = 0;
  return () => {
    v += 1;
    const i = good(w, structuredClone(kept), plan[v - 1])();
    i.document.envelope.version = v;
    return i;
  };
};

test('a council field rewritten and unlisted is revised once with the '
  + 'rule restated, then files', async () => {
  const w = await prepare('council-rule-1');
  const seen = [];
  const input = versioned(w, await keptOf(), [rewrite, undefined]);
  const r = await make(w, {}, inOrder(spy(seen, input), spy(seen, input)),
    scriptedAsk(['approved']).ask);
  assert.equal(r.code, 0, r.out);
  assert.equal(seen.length, 2);
  assert.doesNotMatch(seen[0], /Rule restated/);
  assert.ok(seen[1].includes(COUNCIL_RULE), 'the revision lacks the rule');
  assert.ok(read(w.file).records.some((x) => x.artifact
    === 'website-concept'));
});

test('a revision that still rewrites an unlisted council field is '
  + 'refused and nothing is filed', async () => {
  const w = await prepare('council-rule-2');
  const seen = [];
  const input = versioned(w, await keptOf(), [rewrite, rewrite, rewrite,
    rewrite]);
  const r = await make(w, {}, inOrder(spy(seen, input), spy(seen, input),
    spy(seen, input), spy(seen, input)),
    scriptedAsk(['approved']).ask);
  assert.equal(r.code, 1);
  assert.match(r.out, /differs from the council's|gate revision/);
  assert.ok(seen[1].includes(COUNCIL_RULE));
  assert.equal(read(w.file).records.filter((x) => x.artifact
    === 'website-concept').length, 0);
});

test('the maker brief names the words the ambition check refuses',
async () => {
  const { conceptShared } = await import('./lib/make-concept.mjs');
  const text = conceptShared([], 0, {}, {}, [], '');
  assert.match(text, /Word check \(4rb\)/);
  const { copyAmbitionFaults } = await import(
    './lib/ambition-gate.mjs');
  assert.deepEqual(copyAmbitionFaults(text), [],
    'the brief must not trip the door it passes through');
});

test('the review brief carries the word check and trips no gate',
async () => {
  const { reviewTask } = await import('./lib/make-concept.mjs');
  const { copyAmbitionFaults } = await import('./lib/ambition-gate.mjs');
  const text = reviewTask({ landingConcepts: [] }, undefined, undefined);
  assert.match(text, /Word check \(4rb\)/);
  const mine = text.slice(text.indexOf('Word check'),
    text.indexOf('Your reply starts'));
  assert.deepEqual(copyAmbitionFaults(mine), []);
});
