// The pages of one run share one retrieval, and what they share is in the
// cached system text: the message holds the page's own part.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assemble } from './lib/model-door.mjs';
import { messageOf, systemWith } from './lib/prompt-cache.mjs';

const queries = ['Write the page about insurance claims and renewals',
  'Write the page about social posts, ads and the content calendar',
  'Write the page about drawings, submittals and site review'];
const at = (more) => assemble('copywriter', undefined,
  { step: 'website-copy', service: 'website', ...more });
const ids = (k) => k.passages.map((p) => p.id);

test('no page loses a passage it had', () => {
  const shared = new Set(ids(at({ query: queries[0], queries })));
  for (const query of queries) {
    for (const id of ids(at({ query }))) assert.ok(shared.has(id), id);
  }
});

test('every page of the run is given the same passages', () => {
  const [a, b] = [0, 1].map((i) => at({ query: queries[i], queries }));
  assert.deepEqual(ids(a), ids(b));
  assert.equal(a.shared, true);
});

test('what is shared goes in the system text, the task alone in the'
  + ' message', () => {
  const k = { prefix: 'P', tail: 'T', guides: 'GUIDES',
    passageBlock: 'PASSAGES', shared: true };
  assert.equal(messageOf('Page "A".', k), 'Page "A".');
  assert.match(systemWith(k, 'S', ''), /GUIDES[\s\S]*PASSAGES[\s\S]*S/);
  const own = { ...k, shared: false };
  assert.equal(messageOf('x', own), 'PASSAGES\n\nGUIDES\n\nx');
});
