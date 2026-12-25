// LEDGER 4wa, 4xm: a held client line (English in both languages
// until the gate runs) is a deliberate, reviewed act. A key added to
// org/client-arabic/held.json must also be added to the pinned list
// org/client-arabic/held-list.json in the same change.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (f) => JSON.parse(fs.readFileSync(
  new URL(`../org/client-arabic/${f}`, import.meta.url), 'utf8'));
const held = Object.entries(read('held.json').lines).flatMap(
  ([g, d]) => Object.keys(d).map((k) => `${g}.${k}`));
const pinned = read('held-list.json').keys;

test('4wa: every held key is in the pinned list', () => {
  const extra = held.filter((k) => !pinned.includes(k));
  assert.deepEqual(extra, [], 'held.json has keys that are not in '
    + 'org/client-arabic/held-list.json: add them there on purpose');
});

test('4wa: the pinned list has no duplicates and is sorted', () => {
  assert.equal(new Set(pinned).size, pinned.length);
  assert.deepEqual([...pinned].sort(), pinned);
});

test('4wa: a held line has English only, never Arabic letters', () => {
  const text = JSON.stringify(read('held.json').lines);
  assert.doesNotMatch(text, /[\u0600-\u06FF]/);
});

test('4wa: a key leaving held.json leaves the pinned list too', () => {
  const stale = pinned.filter((k) => !held.includes(k));
  assert.deepEqual(stale, []);
});

test('4wa: a screen listed as held has a reason and waiting lines', () => {
  const gated = read('gated.json').gated;
  const lines = read('held.json').lines;
  const screens = Object.entries(read('held-list.json').screens);
  assert.deepEqual(screens.map(([s]) => s).sort(),
    ['/client/chat', '/start/social']);
  for (const [screen, d] of screens) {
    assert.ok(d.why.length > 20, `${screen} says why`);
    for (const g of d.groups) {
      assert.ok(!gated.includes(g) || Object.keys(lines[g] ?? {}).length,
        `${screen}: ${g} has its Arabic again, so take it off the list`);
    }
  }
});

test('4wa: a whole group shown in English is listed with its reason', () => {
  const gated = read('gated.json').gated;
  const groups = Object.entries(read('held-list.json').groups);
  assert.deepEqual(groups.map(([g]) => g),
    ['brand-guide', 'print-labels', 'search', 'service-chats']);
  for (const [g, why] of groups) {
    assert.ok(why.length > 20, `${g} says why`);
    assert.ok(!gated.includes(g), `${g} passed the gate: take it off`);
  }
});
