import { test } from 'node:test';
import assert from 'node:assert/strict';
import { entryOf, loadAll } from './check-visual-evidence.mjs';
import { aspectLine, certificate, injection, render }
  from './category-certificate.mjs';
import { ASPECTS } from './lib/visual-aspects.mjs';

const NOW = Date.parse('2026-12-17T20:00:00Z');
const ROWS = [
  { id: '4nt', grade: 'enforced', evidence: ['a.test.mjs', 'test: x'] },
  { id: '4nu', grade: 'enforced', evidence: ['b.test.mjs'] },
];
const yes = () => true;
const fresh = () => structuredClone(loadAll());

test('4nu injection is proved by enforced rows with files', () => {
  assert.ok(injection(ROWS, yes).every((i) => i.ok));
  assert.ok(!injection(ROWS, () => false).some((i) => i.ok));
  const none = injection([], yes);
  assert.deepEqual(none.map((i) => i.ok), [false, false]);
  assert.equal(injection([{ ...ROWS[0], grade: 'missing' }, ROWS[1]],
    yes)[0].ok, false);
});

test('4nu a category with every aspect and proof is closed', () => {
  const a = fresh();
  const c = certificate(a, 'seo', ROWS, NOW, yes);
  assert.equal(c.problems.length, 0);
  assert.equal(c.closed, true);
  assert.match(render(c), /CLOSED: seo/);
  assert.equal(c.count, 5);
});

test('4nu a missing aspect or injection leaves it not closed', () => {
  const a = fresh();
  delete entryOf(a, 'mutant').aspects.texture;
  const c = certificate(a, 'seo', ROWS, NOW, yes);
  assert.equal(c.closed, false);
  assert.match(render(c), /NOT CLOSED: seo/);
  assert.match(render(c), /aspect texture is missing/);
  const open = certificate(fresh(), 'seo', [], NOW);
  assert.equal(open.closed, false);
  assert.match(render(open), /not yet injected 4nt/);
});

test('4nu a notSeen reference keeps its category open', () => {
  const a = fresh();
  const c = certificate(a, 'brand', ROWS, NOW);
  assert.ok(c.notSeen.includes('vowels.ae'));
  assert.equal(c.closed, false);
  assert.match(render(c), /vowels.ae: NOT SEEN/);
});

test('4nu the certificate line names all fifteen aspects', () => {
  const r = entryOf(fresh(), 'mutant');
  const line = aspectLine(r);
  for (const n of ASPECTS) assert.ok(line.includes(`${n}:`), n);
  assert.equal(aspectLine({ aspects: {} }).split('MISSING').length, 16);
});

test('4nu every category prints a certificate from data alone', () => {
  for (const cat of ['website', 'seo', 'brand', 'social']) {
    const c = certificate(fresh(), cat, ROWS, NOW);
    assert.ok(c.count > 0, cat);
    assert.equal(c.lines.length, c.count);
  }
});
