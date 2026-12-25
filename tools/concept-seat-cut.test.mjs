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

// each seat of these steps: what it carries, and where a cut guide goes
for (const [step, role, service] of [
  ['web-concept', 'creative-director', 'website'],
  ['website-design', 'graphic-designer', 'website'],
  ['social-design', 'graphic-designer', 'social-content']]) {
  test(`${step}: cut by action tag only, each guide still sent at its `
    + 'step', () => {
    const extra = ['film-script', 'client-question', 'music-sound',
      'motion-style-information'];
    const call = (ruleStep, actions) => withActions({ ruleStep }, () =>
      assemble(role, undefined, { service, actions, query: 'the piece' }));
    const all = [...map.steps[step], ...extra];
    const whole = call('none', all), made = call(step, all);
    const acts = (k) => new Set(k.pool.guides.opened.map((x) => x.action));
    for (const dropped of ['film-script', 'client-question']) {
      assert.ok(!acts(made).has(dropped), `${dropped} leaves`);
      assert.ok(acts(call('none', [dropped])).has(dropped), dropped);
    }
    assert.ok(acts(made).has('motion-style-information'));
    const files = (k) => new Set(k.pool.guides.opened.map((x) => x.file));
    for (const a of map.steps[step]) {
      for (const f of files(call('none', [a]))) {
        assert.ok(files(made).has(f), `${a}: ${f}`);
      }
    }
    const rows = (n) => map.rows.find(([re]) => new RegExp(re).test(n));
    const out = heads(whole).filter((n) => !heads(made).includes(n)
      && rows(n));
    for (const name of out) {
      const [, tags] = rows(name);
      const action = map.groups[tags[0]]?.[0] ?? tags[0];
      assert.ok(heads(call('none', [action])).includes(name), name);
    }
    console.log(`SIZE ${step} (${role}): rules ${whole.prefix.length} -> ${
      made.prefix.length}, guides ${whole.guides.length} -> ${
      made.guides.length}; leave: ${out.join(', ')}`);
  });
}
