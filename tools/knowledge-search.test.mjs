import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  Bm25, headingsOf, queryTerms, sectionsOf, stem, tagsOf, terms,
} from './lib/knowledge-search.mjs';
import { indexText } from './lib/knowledge-index.mjs';

const DOC = (heading, text, path = 'p/x.md', tags = []) => ({ heading,
  text, path, tags });

test('a word is cut to its stem, a short one is left alone', () => {
  assert.equal(stem('checklists'), stem('checklist'));
  assert.equal(stem('publishing'), stem('published'));
  assert.equal(stem('seo'), 'seo');
  assert.equal(stem('categories'), stem('category'));
});

test('the query carries synonyms at half weight', () => {
  const q = queryTerms('headline');
  assert.equal(q.get(stem('headline')), 1);
  assert.equal(q.get(stem('heading')), 0.5);
  assert.equal(q.get(stem('title')), 0.5);
});

test('headings inside a code fence are not headings', () => {
  const text = '# One\n```\n# not a heading\n```\n## Two\n';
  assert.deepEqual(headingsOf(text).map((h) => h.heading), ['One', 'Two']);
  assert.deepEqual(sectionsOf(text).map((s) => [s.start, s.end]),
    [[1, 4], [5, 5]]);
});

test('text before the first heading is a section of its own', () => {
  const s = sectionsOf('intro\n\n## A\nbody\n');
  assert.deepEqual(s.map((x) => [x.start, x.end, x.heading]),
    [[1, 2, ''], [3, 4, 'A']]);
});

test('tags are the commonest words of a file', () => {
  const t = tagsOf('# Pricing\nprice price price. discount discount. a b');
  assert.equal(t[0], 'price');
  assert.ok(t.includes('discount'));
});

test('a question in other words finds the section (the aim of 4lp)', () => {
  const docs = [
    DOC('Go-live', '- [ ] Named agents available for the first 72 hours.',
      'pm/checklists/go-live.md'),
    DOC('Colour', '- [ ] Palette has six hues and a contrast ratio.',
      'pm/checklists/colour.md'),
    DOC('Budget', 'Spend is capped at the monthly figure.', 'pm/budget.md'),
  ];
  const hit = (q) => new Bm25(docs).search(q, 1)[0]?.doc.path;
  assert.equal(hit('how long must nominated people stay reachable after '
    + 'the site is published'), 'pm/checklists/go-live.md');
  assert.equal(hit('which colours may the palette use'),
    'pm/checklists/colour.md');
  assert.equal(hit('how much may we spend'), 'pm/budget.md');
  assert.equal(new Bm25(docs).search('zebra giraffe').length, 0);
});

test('a heading and a tag count for more than the same word in text', () => {
  const docs = [DOC('Other', 'headline headline', 'a.md'),
    DOC('Headline rules', 'x', 'b.md')];
  assert.equal(new Bm25(docs).search('headline')[0].doc.path, 'b.md');
});

test('terms drop stop words and keep numbers', () => {
  assert.deepEqual(terms('the 72 hours of the site'), ['72', stem('hours'),
    stem('site')]);
});

test('an index line is never past 80 characters', () => {
  const text = `# ${'Long heading '.repeat(20)}\n\n${'word '.repeat(50)}\n`;
  const out = indexText('p', new Map([['d/'.repeat(5) + 'file.md', text]]));
  for (const l of out.split('\n')) assert.ok(l.length <= 80, l);
  assert.equal(JSON.parse(out).pack, 'p');
});
