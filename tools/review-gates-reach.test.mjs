// Review of W-GATES-REACH: a link whose target wraps is still read.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractLinks } from './lib/links.mjs';

test('a target broken by a line end is still a link', () => {
  const got = extractLinks(['[a](../f/acescg', '   .md)', '[b](x.md', ')',
    '[c](y.md "title")']);
  assert.deepEqual(got.map((l) => l.n), [1, 3, 5]);
  assert.match(got[0].target, /acescg\s+\.md/);
  assert.equal(got[1].target, 'x.md');
  assert.equal(got[2].target, 'y.md');
});
