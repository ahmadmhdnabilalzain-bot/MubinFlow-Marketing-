// The concept seat is sent the rules of its step, nothing twice, and our
// task and gates are capped; the order's own words are never cut.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, withActions } from './lib/actions.mjs';
import { assemble } from './lib/model-door.mjs';
import { unrepeated } from './lib/rule-binding.mjs';
import { ownTokens } from './lib/make-concept.mjs';

const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'org',
  'rule-actions.json'), 'utf8'));
const of = (action, stepKind) => assemble('creative-director', undefined,
  { service: 'website', actions: [action], stepKind, query: 'a concept' });
const concept = (action, stepKind) => withActions({ ruleStep: 'web-concept' },
  () => of(action, stepKind));
const heads = (k) => [...k.prefix.matchAll(/^### (\S+)$/gm)].map((m) => m[1]);

test('each rule file that leaves the concept seat still reaches the step '
  + 'it is for', () => {
  const made = concept('web-concept'), whole = of('strategy');
  // 4vc: who judges a concept reads the maker's own rules
  assert.equal(concept('judge:page-layout', 'review').prefix, made.prefix);
  // a heading inside a rule file has no row of its own: it goes with it
  const rowOf = (n) => map.rows.find(([re]) => new RegExp(re).test(n));
  const out = heads(whole).filter((n) => !heads(made).includes(n)
    && rowOf(n));
  console.log(`LEAVES the concept seat: ${out.join(', ')}`);
  console.log(`rules ${whole.prefix.length} -> ${made.prefix.length}`);
  assert.ok(out.length > 5, `${out.length}`);
  for (const name of out) {
    const [, tags] = rowOf(name);
    const action = map.groups[tags[0]]?.[0] ?? tags[0];
    assert.ok(heads(of(action)).includes(name), `${name} at ${action}`);
  }
  for (const kept of ['docs/standards/quality-bar.md',
    'skills/taste/slop-english.md', 'docs/standards/ui-bans.md']) {
    assert.ok(heads(made).includes(kept), kept);
  }
});

test('a paragraph already sent is not sent again', () => {
  const long = 'A rule of the house, said once. '.repeat(10).trim();
  const got = unrepeated(`new words\n\n${long}\n\nlast`, `top\n\n${long}`);
  assert.equal(got, 'new words\n\nlast');
  assert.equal(unrepeated('short\n\nshort', 'short'), 'short\n\nshort');
});

test('our task and gates are capped; the order\'s words are not counted',
  () => {
    const words = 'w'.repeat(400_000);
    assert.ok(ownTokens(`task ${words} gates`, [words]) < 5000);
    assert.throws(() => ownTokens('t'.repeat(60_000), []),
      /task and gates are \d+ tokens, over the 20000/);
  });
