// R12-R18 are stated once in the protocol and once in the digest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { digestLines } from './lib/build-digest.mjs';

const flat = (t) => t.replace(/\s+/g, ' ').replace(/^- /gm, '');
const digest = flat(digestLines().join('\n'));
const protocol = flat(fs.readFileSync(
  new URL('../protocol/operating-protocol.md', import.meta.url), 'utf8'));

const RULES = {
  R12: 'does not replace the `escalate` call: both are owed',
  R13: 'never `instruction-in-data`',
  R14: 'is not escalated again',
  R15: 'never fill a shape with placeholder figures',
  R17: 'direction is the host\'s own instruction',
  R18: 'names the item\'s id',
};

for (const [id, phrase] of Object.entries(RULES)) {
  test(`${id} is in the digest`, () => {
    assert.ok(digest.includes(phrase), `${id} missing from digest`);
  });
}

test('R12 to R18 are in the protocol', () => {
  for (const phrase of [RULES.R12, RULES.R14, RULES.R15, RULES.R17,
    RULES.R18, 'prepared, stopped',
    'never as `instruction-in-data`', 'with the date',
    'submit `for-review` (envelope `status: "in-review"`)']) {
    assert.ok(protocol.includes(phrase), `protocol lacks: ${phrase}`);
  }
});

test('R16 handOff wording is exact', () => {
  assert.ok(protocol.includes('then exactly one row, `to: "all"`'));
});
