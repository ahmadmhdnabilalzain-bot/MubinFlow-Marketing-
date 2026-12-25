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

test('what is shared goes in the system text, the task alone in the'
  + ' message', () => {
  const k = { prefix: 'P', tail: 'T', guides: 'GUIDES',
    passageBlock: 'PASSAGES', shared: true };
  assert.equal(messageOf('Page "A".', k), 'Page "A".');
  assert.match(systemWith(k, 'S', ''), /GUIDES[\s\S]*PASSAGES[\s\S]*S/);
  const own = { ...k, shared: false };
  assert.equal(messageOf('x', own), 'PASSAGES\n\nGUIDES\n\nx');
});
