// The right passages (LEDGER 4zl): no list of links for a maker or a
// judge, no other craft's page where the call's guides are opened.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retrieve } from './lib/pool-retrieve.mjs';

const ask = (more) => retrieve({ services: ['social-content'],
  role: 'copywriter', limit: 40, maxChars: 200000,
  query: 'instagram reel hook caption sources website landing page', ...more });
const packs = (rows) => new Set(rows.map((r) => /^skills\/([\w-]+)\//
  .exec(r.path)?.[1]).filter(Boolean));

test('a making or judging call is sent no sources.md', () => {
  for (const kind of ['make', 'review', 'plan']) {
    const got = ask({ kind });
    assert.ok(got.length > 0, 'retrieval is not empty');
    assert.deepEqual(got.filter((r) => /sources\.md$/.test(r.path)), []);
  }
});

test('with the packs named, other crafts\' pages stay out', () => {
  const all = packs(ask({ kind: 'make' }));
  assert.ok(all.size > 1);
  const only = ask({ kind: 'make', packs: new Set(['copywriter']) });
  assert.ok(only.length > 0);
  assert.deepEqual([...packs(only)], ['copywriter']);
});
