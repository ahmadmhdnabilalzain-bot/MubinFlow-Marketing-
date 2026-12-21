// W-AD-SCRIPTS: the ad and video script check. Three good scripts pass;
// a planted bad script fails on each rule.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkScript } from './ad-script-check.mjs';
import { BAD, GOOD } from './lib/ad-script-fixtures.mjs';

const rules = (s) => [...new Set(checkScript(s).map((f) => f.rule))];

for (const [name, s] of Object.entries(GOOD)) {
  test(`good script ${name} has no fault`, () => {
    assert.deepEqual(checkScript(s), []);
  });
}

for (const [rule, s] of BAD) {
  test(`planted bad script fails on ${rule}`, () => {
    assert.ok(rules(s).includes(rule), `${rule} not flagged: `
      + JSON.stringify(checkScript(s)));
  });
}

test('every rule of the check has a planted script', () => {
  const all = ['missing-field', 'no-proof', 'long-sentence',
    'no-open-question', 'many-asks', 'no-picture', 'bad-picture-source',
    'onscreen-length'];
  assert.deepEqual(all.filter((r) => !BAD.some(([x]) => x === r)), []);
});

test('a noun that looks like an ask is not an ask', () => {
  const s = structuredClone(GOOD.CAFE);
  s.cta.say = 'Message us on WhatsApp for your first morning order.';
  assert.deepEqual(checkScript(s), []);
});

test('an empty script reports the fields, not a crash', () => {
  const f = checkScript({});
  assert.ok(f.length > 10 && f.every((x) => x.rule === 'missing-field'));
});
