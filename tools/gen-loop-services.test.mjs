// Every service a seat's work names must be one the pool map holds
// (4vc): the door refuses any other, so such a seat would only work
// when MF_USAGE_SERVICE is set.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const json = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));

test('4vc: every workServices value is a service in the pool map', () => {
  const held = Object.keys(json('org/knowledge-map.json').services);
  const work = json('org/gen-loop.json').workServices;
  assert.ok(Object.keys(work).length > 0);
  for (const [w, s] of Object.entries(work)) {
    assert.ok(held.includes(s), `${w} -> ${s} is not in the map`);
  }
});

test('4vc: the work names map to their services', () => {
  const w = json('org/gen-loop.json').workServices;
  // a reply names its own services (30 December): no one word does it
  assert.equal(w.reply, undefined);
  assert.equal(w['logo-making'], 'logo-and-identity');
  assert.equal(w['logo-brief'], 'logo-and-identity');
  for (const k of ['picture-making', 'social-post', 'caption']) {
    assert.equal(w[k], 'social-content', k);
  }
});
