import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAll } from './check-url-design.mjs';

test('clean encoded Arabic slug and paged URL pass', () => {
  const res = checkAll([
    'https://example.ae/ar/%D9%86%D8%B9%D9%86%D8%A7%D8%B9/',
    { url: 'https://example.ae/shop/?page=2',
      canonical: 'https://example.ae/shop/?page=2' },
  ]);
  assert.deepEqual(res, []);
});

test('fragment, underscore and page-1 canonical are flagged', () => {
  const res = checkAll([
    'https://example.ae/shop/#page=2',
    'https://example.ae/summer_sale/',
    { url: 'https://example.ae/shop/?page=3',
      canonical: 'https://example.ae/shop/' },
  ]);
  const rules = res.map((r) => r.rule);
  assert.ok(rules.includes('fragment changes content or page'));
  assert.ok(rules.includes('underscore in path'));
  assert.ok(rules.includes('page 2+ canonical points to page 1'));
});

test('edge: raw Arabic is an error, encoded upper-case hex is not', () => {
  const raw = checkAll(['https://example.ae/ar/نعناع/']);
  assert.equal(raw[0].rule, 'raw non-ASCII characters');
  assert.equal(raw[0].severity, 'error');
  const enc = checkAll(['https://example.ae/%D9%86%D8%B9/']);
  assert.deepEqual(enc, []);
});

test('edge: invalid URL string is reported, not thrown', () => {
  const res = checkAll(['not a url']);
  assert.equal(res[0].rule, 'not a valid URL');
});
