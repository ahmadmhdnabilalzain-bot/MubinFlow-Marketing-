// What a maker was sent on a ruling: the ruling's words, then the refused
// work. A test asserts the words exactly and that the work follows.
import assert from 'node:assert/strict';
import { REFUSED } from './ruled-order.mjs';

export function wordsOf(sent) {
  const at = String(sent).indexOf(`\n\n${REFUSED}\n`);
  assert.ok(at >= 0, `no refused work follows: ${sent}`);
  return String(sent).slice(0, at);
}

/** The findings line a reviewer's answer declares, as its task asks. */
export const FOUND = 'Findings: {"findings": [{"finding": "the light is '
  + 'flat", "kind": "light"}]}';
