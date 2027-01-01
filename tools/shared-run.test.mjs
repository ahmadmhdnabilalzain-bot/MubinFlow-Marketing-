// The pages of one run share one retrieval, and what they share is in the
// cached system text: the message holds the page's own part.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { messageOf, systemWith } from './lib/prompt-cache.mjs';

test('what is shared goes in the system text, the task alone in the'
  + ' message', () => {
  const k = { prefix: 'P', tail: 'T', guides: 'GUIDES',
    passageBlock: 'PASSAGES', shared: true };
  assert.equal(messageOf('Page "A".', k), 'Page "A".');
  assert.match(systemWith(k, 'S', ''), /GUIDES[\s\S]*PASSAGES[\s\S]*S/);
  const own = { ...k, shared: false };
  assert.equal(messageOf('x', own), 'PASSAGES\n\nGUIDES\n\nx');
});
