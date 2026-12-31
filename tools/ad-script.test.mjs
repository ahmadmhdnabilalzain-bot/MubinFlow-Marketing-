// W-AD-SCRIPTS: the ad and video script check. Three good scripts pass;
// a planted bad script fails on each rule.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkScript, requiredScriptReasons } from
  './ad-script-check.mjs';
import { BAD, BAD_SHAPES, GOOD, ONCE_REFUSED } from
  './lib/ad-script-fixtures.mjs';

const rules = (s) => [...new Set(checkScript(s).map((f) => f.rule))];

for (const [name, s] of Object.entries(GOOD)) {
  test(`good script ${name} has no fault`, () => {
    assert.deepEqual(checkScript(s), []);
  });
}

for (const [rule, s] of [...BAD, ...BAD_SHAPES]) {
  test(`planted bad script fails on ${rule}`, () => {
    assert.ok(rules(s).includes(rule), `${rule} not flagged: `
      + JSON.stringify(checkScript(s)));
  });
}

for (const [name, s] of ONCE_REFUSED) {
  test(`${name} is no longer a fault (rule 4za)`, () => {
    assert.deepEqual(checkScript(s), []);
  });
}

test('every rule of the check has a planted script', () => {
  const all = ['beat-order', 'explainer-length', 'words-per-second',
    'scene-idea', 'launch-sequence', 'reveal-beat', 'off-beat',
    'launch-cta', 'calendar-order', 'cutdown', 'missing-field', 'no-proof',
    'many-asks', 'no-picture', 'bad-picture-source',
    'onscreen-length'];
  assert.deepEqual(all.filter((r) => ![...BAD, ...BAD_SHAPES]
    .some(([x]) => x === r)), []);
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

test('a named shape makes the check required; no shape keeps it optional',
  () => {
    assert.deepEqual(requiredScriptReasons(undefined, undefined), []);
    assert.deepEqual(requiredScriptReasons(undefined, GOOD.CAFE), []);
    assert.match(requiredScriptReasons('explainer')[0], /carries its script/);
    assert.match(requiredScriptReasons('poem', GOOD.CAFE)[0], /not one of/);
    assert.match(requiredScriptReasons('launch', GOOD.EXPLAINER)[0],
      /the script is explainer/);
    assert.deepEqual(requiredScriptReasons('explainer', GOOD.EXPLAINER), []);
  });

test('explainer words: 30, 45 and 60 second budgets at 2.5 a second', () => {
  const total = (s) => [...s.lead, ...s.body].reduce((n, l) => n
    + l.say.split(/\s+/).length, 0);
  assert.ok(total(GOOD.EXPLAINER) <= 112.5);
  const s = structuredClone(GOOD.EXPLAINER);
  s.explainer.seconds = 30;
  assert.ok(checkScript(s).some((x) => x.rule === 'words-per-second'
    && /at most 75/.test(x.why)));
});

test('a stock picture is not a licensed one', () => {
  const s = structuredClone(Object.values(GOOD)[0]);
  const line = [...(s.lead ?? []), ...(s.body ?? [])][0];
  line.picture = 'Stock photo of a smiling barista';
  line.from = 'licensed';
  assert.ok(rules(s).includes('bad-picture-source'));
});
