// The list a test loops over, refused when it is empty: a loop over
// nothing asserts nothing, and the test would pass with its subject gone.
import assert from 'node:assert/strict';

export function nonEmpty(list) {
  const all = [...(list ?? [])];
  assert.ok(all.length > 0, 'there is nothing to check: the list is empty');
  return all;
}
