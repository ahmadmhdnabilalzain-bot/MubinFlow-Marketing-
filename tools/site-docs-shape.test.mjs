// The page shape (W-SITE-DOCS) the builder needs, checked in code before
// any review, and the filed sample read by the builder's own reader.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { shapeFaults } from './lib/site-copy-shape.mjs';
import { pairFaults, parseCopy } from './lib/site-build/copy-parse.mjs';

const block = (n) => Array(n).fill('word').join(' ');
const page = (n = 45) => `# Head\n\n${block(n)}\n\n## Part\n\n${block(n)}`;

test('a page in the shape passes, footer on the home page only', () => {
  assert.deepEqual(shapeFaults(page(), { heading: 'Head', count: 1 }), []);
  const footed = `${page()}\n\n---\n\nFooter line`;
  assert.deepEqual(shapeFaults(footed, { home: true }), []);
  assert.match(shapeFaults(footed).join(), /only the home page/);
});

test('every break of the shape is told at once', () => {
  const bad = `Head\n\n## Only AI`;
  const out = shapeFaults(bad, { count: 2 }).join(' | ');
  for (const re of [/"# " heading line/, /1 "## " sections/,
    /names AI in a heading/, /no answer paragraph/]) assert.match(out, re);
  assert.match(shapeFaults(page(), { heading: 'Other' }).join(),
    /exactly the heading/);
});

test('a paragraph of any length stands: 40 to 60 words is an aim', () => {
  for (const n of [1, 30, 70, 400]) {
    assert.deepEqual(shapeFaults(page(n)), [], String(n));
  }
});

test('the sample copy builds: the builder reads every page', () => {
  const doc = JSON.parse(fs.readFileSync(new URL(
    '../lab/w-site-docs/samples/website-copy.json', import.meta.url)));
  assert.deepEqual(doc.body.pages.map((p) => p.path), ['/',
    '/insurance-brokers', '/marketing', '/about', '/contact', '/privacy',
    '/terms']);
  // legal pages are the client's text, not ours to shape
  for (const p of doc.body.pages.filter((x) =>
    !/privacy|terms/.test(x.path))) {
    const en = parseCopy(p.english, p.heading);
    const ar = parseCopy(p.arabic);
    assert.deepEqual(pairFaults(p.path, en, ar), [], p.path);
    for (const text of [p.english, p.arabic]) {
      assert.deepEqual(shapeFaults(text, { home: p.path === '/' }), [],
        p.path);
    }
  }
});
